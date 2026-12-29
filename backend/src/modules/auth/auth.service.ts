import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { Redis } from 'ioredis';
import * as nodemailer from 'nodemailer';
import { UserStatus } from '../users/enums/user-status.enum';
import { UserRole } from '../users/enums/user-role.enum';
import { PartnersService } from '../partner/partners.service';
import { RegisterPartnerDto } from './dto/register-partner.dto';
import { UpdateUserProfileDto } from '../users/dto/update-user-profile.dto';

@Injectable()
export class AuthService implements OnModuleDestroy {
  private readonly logger = new Logger(AuthService.name);
  private redisClient: Redis;
  private transporter: nodemailer.Transporter;

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private partnersService: PartnersService,
  ) {
    const redisUrl = process.env.REDIS_URL?.trim();
    const redisOptions = {
      retryStrategy: (times: number) => (times > 3 ? null : Math.min(times * 500, 2000)),
      maxRetriesPerRequest: 1,
    };
    if (redisUrl && redisUrl.startsWith('redis')) {
      this.redisClient = new Redis(redisUrl, redisOptions);
    } else {
      this.logger.warn(
        '[REDIS] REDIS_URL is invalid or missing. Falling back to localhost.',
      );
      this.redisClient = new Redis(redisOptions); // localhost:6379
    }
    this.redisClient.on('error', (err: Error) => {
      this.logger.warn(`[REDIS] Connection error: ${err.message}`);
    });

    // Setup Nodemailer
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });
  }

  onModuleDestroy() {
    this.redisClient.disconnect();
    this.transporter.close();
  }

  private async checkOtpRateLimit(email: string) {
    const cooldownKey = `otp_cooldown:${email}`;
    const dailyKey = `otp_daily:${email}`;
    const todayStr = new Date().toISOString().slice(0, 10);
    const dailyKeyToday = `${dailyKey}:${todayStr}`;

    const isInCooldown = await this.redisClient.get(cooldownKey);
    if (isInCooldown) {
      throw new BadRequestException('Vui lòng đợi 60 giây trước khi yêu cầu mã OTP mới.');
    }

    const dailyCount = await this.redisClient.incr(dailyKeyToday);
    if (dailyCount === 1) {
      await this.redisClient.expire(dailyKeyToday, 86400); // 24h
    }
    if (dailyCount > 5) {
      throw new BadRequestException('Bạn đã vượt quá giới hạn 5 lần yêu cầu OTP trong hôm nay.');
    }

    await this.redisClient.set(cooldownKey, '1', 'EX', 60);
  }

  // SEND OTP
  async sendOtp(email: string) {
    await this.checkOtpRateLimit(email);

    // 1. Kiểm tra xem email đã tồn tại trong DB chưa
    const existingUser = await this.usersService.findByEmail(email);
    if (existingUser) {
      throw new BadRequestException(
        'Email này đã được đăng ký. Vui lòng đăng nhập.',
      );
    }

    // 2. Sinh 6 số ngẫu nhiên an toàn mật mã
    const otp = crypto.randomInt(100000, 1000000).toString();

    // Hash OTP
    const hashedOtp = await bcrypt.hash(otp, 10);

    // Lưu vào Redis kèm mục đích để không dùng chéo giữa các luồng OTP
    const key = `otp:email:${email}`;
    await this.redisClient.set(key, hashedOtp, 'EX', 300); // 300 giây = 5 phút
    await this.redisClient.set(`otp:purpose:${email}`, 'register', 'EX', 300);

    this.logger.debug(`[OTP] Mã xác thực đã được tạo cho email ${email}`);

    this.transporter
      .sendMail({
        from: `"EcoHabit" <${process.env.MAIL_USER}>`,
        to: email,
        subject: 'Mã xác thực OTP của bạn - EcoHabit',
        text: `Mã OTP của bạn là: ${otp}. Mã có hiệu lực trong 5 phút.`,
        html: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h2 style="color: #2E5D3A;">Xin chào!</h2>
                    <p>Bạn đã yêu cầu một mã xác thực (OTP) để đăng ký tài khoản EcoHabit.</p>
                    <h3 style="background: #F3F8F4; padding: 10px; text-align: center; color: #1B3A1E; border-radius: 8px;">
                        Mã OTP của bạn là: <strong style="font-size: 24px;">${otp}</strong>
                    </h3>
                    <p style="color: #8FA892; font-size: 12px;">Mã này có hiệu lực trong vòng 5 phút. Vui lòng không chia sẻ mã này với bất kỳ ai.</p>
                </div>
            `,
      })
      .catch((error) => {
        console.error('[EMAIL ERROR] Failed to send OTP email:', error);
      });

    return { message: 'Mã OTP đã được gửi đến email của bạn' };
  }

  //VERIFY OTP
  async verifyOtp(email: string, otp: string) {
    const attemptKey = `otp:attempts:${email}`;
    const attemptsStr = await this.redisClient.get(attemptKey);
    const attempts = attemptsStr ? parseInt(attemptsStr) : 0;

    if (attempts >= 5) {
      // Xoá OTP nếu quá số lần thử
      await this.redisClient.del(`otp:email:${email}`);
      throw new UnauthorizedException(
        'Bạn đã nhập sai quá số lần quy định. Vui lòng gửi lại mã OTP.',
      );
    }

    const otpKey = `otp:email:${email}`;
    const hashedOtp = await this.redisClient.get(otpKey);

    if (!hashedOtp) {
      throw new UnauthorizedException('Mã OTP đã hết hạn hoặc không tồn tại.');
    }

    const isMatch = await bcrypt.compare(otp, hashedOtp);
    if (!isMatch) {
      // Tăng số lần thử
      await this.redisClient.incr(attemptKey);
      if (attempts === 0) {
        await this.redisClient.expire(attemptKey, 300); // 5 phút
      }
      throw new UnauthorizedException('Mã OTP không chính xác.');
    }

    // Đọc mục đích OTP (tránh dùng chéo giữa register / reset / change)
    const purpose = (await this.redisClient.get(`otp:purpose:${email}`)) || 'register';

    // Nếu đúng, xoá OTP, purpose và attempts
    await this.redisClient.del(otpKey, `otp:purpose:${email}`, attemptKey);

    // Lưu giấy phép "đã xác thực" theo đúng mục đích với thời hạn 5 phút (300s)
    await this.redisClient.set(`verified:${purpose}:${email}`, 'true', 'EX', 300);

    return { message: 'Xác thực OTP thành công.' };
  }

  // REGISTER
  async register(email: string, password: string, fullName: string) {
    // Kiểm tra xem email đã được xác minh cho luồng đăng ký chưa
    const verifiedKey = `verified:register:${email}`;
    const isVerified = await this.redisClient.get(verifiedKey);

    if (!isVerified) {
      throw new BadRequestException(
        'Vui lòng xác minh email trước khi tạo tài khoản.',
      );
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await this.usersService.create({
      email,
      passwordHash: hashed,
      fullName,
    });

    // Xoá giấy phép sau khi đăng ký thành công
    await this.redisClient.del(verifiedKey);

    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      avatarUrl: user.avatarUrl,
      dateOfBirth: user.dateOfBirth,
      role: user.role,
      status: user.status,
      pointsBalance: user.pointsBalance,
    };
  }

  //REGISTER PARTNER
  async registerPartner(dto: RegisterPartnerDto) {
    // Kiểm tra OTP
    const verifiedKey = `verified:register:${dto.email}`;
    const isVerified = await this.redisClient.get(verifiedKey);

    if (!isVerified) {
      throw new BadRequestException(
        'Vui lòng xác minh email trước khi tạo tài khoản đối tác.',
      );
    }

    // Tạo User với role PARTNER
    const hashed = await bcrypt.hash(dto.password, 10);
    const user = await this.usersService.create({
      email: dto.email,
      passwordHash: hashed,
      fullName: dto.contactPerson,
      role: UserRole.PARTNER,
    });

    // Tạo PartnerProfile
    await this.partnersService.createPartnerProfile(user, {
      organizationName: dto.organizationName,
      contactName: dto.contactPerson,
      contactPhone: dto.contactPhone,
      contactEmail: dto.email,
    });

    // Xoá OTP
    await this.redisClient.del(verifiedKey);

    return { message: 'Đăng ký đối tác thành công. Vui lòng chờ phê duyệt.' };
  }

  // LOGIN
  async login(email: string, password: string) {
    const attemptKey = `login:attempts:${email.toLowerCase().trim()}`;

    if (this.redisClient && this.redisClient.status === 'ready') {
      try {
        const attempts = await Promise.race([
          this.redisClient.get(attemptKey),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 300)),
        ]);
        if (attempts && parseInt(attempts, 10) >= 10) {
          throw new UnauthorizedException('Tài khoản tạm thời bị khóa đăng nhập 15 phút do nhập sai mật khẩu nhiều lần.');
        }
      } catch (err) {
        if (err instanceof UnauthorizedException) throw err;
      }
    }

    const user = await this.usersService.findByEmailWithPassword(email);

    if (!user) {
      throw new UnauthorizedException('Email hoặc mật khẩu không chính xác');
    }

    if (user.status === UserStatus.LOCKED || user.status === UserStatus.BANNED) {
      throw new UnauthorizedException('Tài khoản của bạn đã bị khoá.');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);

    if (!isMatch) {
      if (this.redisClient && this.redisClient.status === 'ready') {
        try {
          const count = await this.redisClient.incr(attemptKey);
          if (count === 1) {
            await this.redisClient.expire(attemptKey, 15 * 60);
          }
        } catch {}
      }
      throw new UnauthorizedException('Email hoặc mật khẩu không chính xác');
    }

    if (this.redisClient && this.redisClient.status === 'ready') {
      try {
        await this.redisClient.del(attemptKey);
      } catch {}
    }

    const payload = {
      sub: user.id,
      role: user.role,
      fullName: user.fullName,
      email: user.email,
    };

    // Fetch partner profile if user is a PARTNER
    let partnerProfile: any = null;
    if (user.role === UserRole.PARTNER) {
      partnerProfile = await this.partnersService.getPartnerSummaryByUserId(
        user.id,
      );

      if (partnerProfile) {
        if (partnerProfile.approvalStatus === 'PENDING') {
          throw new UnauthorizedException('Tài khoản đang chờ phê duyệt.');
        }
        if (partnerProfile.approvalStatus === 'REJECTED') {
          throw new UnauthorizedException('Tài khoản đã bị từ chối.');
        }
      }
    }

    const refreshToken = crypto.randomUUID();
    const refreshTokenKey = this.getRefreshTokenKey(refreshToken);
    if (this.redisClient && this.redisClient.status === 'ready') {
      try {
        await Promise.race([
          this.redisClient.set(
            refreshTokenKey,
            user.id,
            'EX',
            7 * 24 * 60 * 60, // 7 days
          ),
          new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 500)),
        ]);
      } catch (err) {
        this.logger.warn(`Redis store refresh_token failed: ${(err as Error).message}`);
      }
    }

    return {
      access_token: this.jwtService.sign(payload),
      refresh_token: refreshToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        pointsBalance: user.pointsBalance,
        avatarUrl: user.avatarUrl,
        dateOfBirth: user.dateOfBirth,
        role: user.role,
        status: user.status,
      },
      partnerProfile,
    };
  }

  //  SEND OTP FOR PASSWORD RESET
  async sendPasswordResetOtp(email: string) {
    await this.checkOtpRateLimit(email);

    // 1. Kiểm tra xem email có tồn tại không
    const existingUser = await this.usersService.findByEmail(email);
    if (!existingUser) {
      throw new BadRequestException(
        'Email này chưa được đăng ký trong hệ thống.',
      );
    }

    // 2. Sinh 6 số ngẫu nhiên an toàn mật mã
    const otp = crypto.randomInt(100000, 1000000).toString();

    // Hash OTP
    const hashedOtp = await bcrypt.hash(otp, 10);

    // Lưu vào Redis kèm mục đích khôi phục mật khẩu
    const key = `otp:email:${email}`;
    await this.redisClient.set(key, hashedOtp, 'EX', 300); // 300 giây = 5 phút
    await this.redisClient.set(`otp:purpose:${email}`, 'reset', 'EX', 300);

    this.logger.debug(`[OTP] Mã khôi phục mật khẩu đã được tạo cho email ${email}`);

    this.transporter
      .sendMail({
        from: `"EcoHabit" <${process.env.MAIL_USER}>`,
        to: email,
        subject: 'Khôi phục mật khẩu - EcoHabit',
        text: `Mã OTP khôi phục mật khẩu của bạn là: ${otp}. Mã có hiệu lực trong 5 phút.`,
        html: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h2 style="color: #2E5D3A;">Khôi phục mật khẩu</h2>
                    <p>Bạn đã yêu cầu đặt lại mật khẩu cho tài khoản EcoHabit.</p>
                    <h3 style="background: #F3F8F4; padding: 10px; text-align: center; color: #1B3A1E; border-radius: 8px;">
                        Mã OTP của bạn là: <strong style="font-size: 24px;">${otp}</strong>
                    </h3>
                    <p style="color: #8FA892; font-size: 12px;">Mã này có hiệu lực trong vòng 5 phút. Vui lòng không chia sẻ mã này với bất kỳ ai.</p>
                </div>
            `,
      })
      .catch((error) => {
        console.error(
          '[EMAIL ERROR] Failed to send reset password OTP email:',
          error,
        );
      });

    return {
      message: 'Mã OTP khôi phục mật khẩu đã được gửi đến email của bạn',
    };
  }

  // SEND OTP FOR CHANGE PASSWORD
  async sendChangePasswordOtp(userId: string, oldPassword?: string) {
    const user = await this.usersService.findByIdWithPassword(userId);
    if (!user) {
      throw new BadRequestException('Không tìm thấy người dùng.');
    }

    if (oldPassword) {
      if (!user.passwordHash) {
        throw new BadRequestException('Tài khoản này chưa thiết lập mật khẩu (đăng nhập qua mạng xã hội).');
      }
      const isMatch = await bcrypt.compare(oldPassword, user.passwordHash);
      if (!isMatch) {
        throw new BadRequestException('Mật khẩu hiện tại không chính xác.');
      }
    }

    const email = user.email;
    await this.checkOtpRateLimit(email);

    // Sinh 6 số ngẫu nhiên an toàn mật mã
    const otp = crypto.randomInt(100000, 1000000).toString();

    // Hash OTP
    const hashedOtp = await bcrypt.hash(otp, 10);

    // Lưu vào Redis kèm mục đích đổi mật khẩu
    const key = `otp:email:${email}`;
    await this.redisClient.set(key, hashedOtp, 'EX', 300); // 300 giây = 5 phút
    await this.redisClient.set(`otp:purpose:${email}`, 'change', 'EX', 300);

    this.logger.debug(`[OTP] Mã đổi mật khẩu đã được tạo cho email ${email}`);

    this.transporter
      .sendMail({
        from: `"EcoHabit" <${process.env.MAIL_USER}>`,
        to: email,
        subject: 'Đổi mật khẩu - EcoHabit',
        text: `Mã OTP xác thực đổi mật khẩu của bạn là: ${otp}. Mã có hiệu lực trong 5 phút.`,
        html: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h2 style="color: #2E5D3A;">Xác thực đổi mật khẩu</h2>
                    <p>Bạn đang yêu cầu đổi mật khẩu cho tài khoản EcoHabit.</p>
                    <h3 style="background: #F3F8F4; padding: 10px; text-align: center; color: #1B3A1E; border-radius: 8px;">
                        Mã OTP của bạn là: <strong style="font-size: 24px;">${otp}</strong>
                    </h3>
                    <p style="color: #8FA892; font-size: 12px;">Mã này có hiệu lực trong vòng 5 phút. Vui lòng không chia sẻ mã này với bất kỳ ai.</p>
                </div>
            `,
      })
      .catch((error) => {
        console.error(
          '[EMAIL ERROR] Failed to send change password OTP email:',
          error,
        );
      });

    return {
      message: 'Mã OTP xác nhận đổi mật khẩu đã được gửi đến email của bạn',
    };
  }

  // RESET PASSWORD
  async resetPassword(email: string, newPassword: string) {
    // Kiểm tra xem email đã được xác minh cho luồng reset chưa
    const verifiedKey = `verified:reset:${email}`;
    const isVerified = await this.redisClient.get(verifiedKey);

    if (!isVerified) {
      throw new BadRequestException(
        'Vui lòng xác minh OTP trước khi đặt lại mật khẩu.',
      );
    }

    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new BadRequestException('Không tìm thấy người dùng.');
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    await this.usersService.updatePassword(user.id, hashed);

    // Xoá giấy phép sau khi đổi mật khẩu thành công
    await this.redisClient.del(verifiedKey);

    return { message: 'Mật khẩu đã được đặt lại thành công.' };
  }

  //  GET PROFILE
  async getProfile(userId: string) {
    const user = await this.usersService.findById(userId);
    if (!user) throw new UnauthorizedException('User not found');
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      pointsBalance: user.pointsBalance,
      avatarUrl: user.avatarUrl,
      dateOfBirth: user.dateOfBirth,
      role: user.role,
      status: user.status,
    };
  }

  async updateProfile(userId: string, dto: UpdateUserProfileDto) {
    const user = await this.usersService.updateProfile(userId, dto);
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      pointsBalance: user.pointsBalance,
      avatarUrl: user.avatarUrl,
      dateOfBirth: user.dateOfBirth,
      role: user.role,
      status: user.status,
    };
  }

  // CHANGE PASSWORD (Logged-in User)
  async changePassword(
    userId: string,
    oldPassword: string,
    newPassword: string,
  ) {
    const user = await this.usersService.findByIdWithPassword(userId);
    if (!user) throw new UnauthorizedException('User not found');

    const verifiedKey = `verified:change:${user.email}`;
    const isVerified = await this.redisClient.get(verifiedKey);

    if (!isVerified) {
      throw new BadRequestException('Vui lòng xác minh OTP trước khi đổi mật khẩu.');
    }

    const isMatch = await bcrypt.compare(oldPassword, user.passwordHash);
    if (!isMatch) {
      throw new BadRequestException('Mật khẩu hiện tại không chính xác.');
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    await this.usersService.updatePassword(user.id, hashed);

    // Xoá giấy phép sau khi đổi mật khẩu thành công
    await this.redisClient.del(verifiedKey);

    return { message: 'Đổi mật khẩu thành công.' };
  }

  //  GENERATE PERSONAL QR
  async generatePersonalQr(userId: string) {
    const payload = {
      sub: userId,
      type: 'PERSONAL_QR',
    };
    return {
      qrToken: this.jwtService.sign(payload, { expiresIn: '5m' }),
    };
  }

  private getRefreshTokenKey(refreshToken: string) {
    const tokenHash = crypto
      .createHash('sha256')
      .update(refreshToken)
      .digest('hex');
    return `refresh_token:${tokenHash}`;
  }

  //  REFRESH TOKEN
  async refreshToken(refreshToken: string) {
    const refreshTokenKey = this.getRefreshTokenKey(refreshToken);
    let userId: string | null = null;
    try {
      userId = await this.redisClient.get(refreshTokenKey);
    } catch (err) {
      this.logger.warn(`Redis get refresh_token failed: ${(err as Error).message}`);
      throw new UnauthorizedException('Không thể xác thực refresh token lúc này.');
    }

    if (!userId) {
      throw new UnauthorizedException('Refresh token không hợp lệ hoặc đã hết hạn.');
    }

    const user = await this.usersService.findById(userId);
    if (
      !user ||
      user.status === UserStatus.LOCKED ||
      user.status === UserStatus.BANNED
    ) {
      throw new UnauthorizedException('Tài khoản không hợp lệ hoặc đã bị khoá.');
    }

    const payload = {
      sub: user.id,
      role: user.role,
      fullName: user.fullName,
      email: user.email,
    };

    // Rotate refresh token
    const newRefreshToken = crypto.randomUUID();
    const newRefreshTokenKey = this.getRefreshTokenKey(newRefreshToken);
    try {
      await this.redisClient.del(refreshTokenKey);
      await this.redisClient.set(
        newRefreshTokenKey,
        user.id,
        'EX',
        7 * 24 * 60 * 60, // 7 days
      );
    } catch (err) {
      this.logger.warn(`Redis rotate refresh_token failed: ${(err as Error).message}`);
      throw new UnauthorizedException('Không thể làm mới phiên đăng nhập lúc này.');
    }

    return {
      access_token: this.jwtService.sign(payload),
      refresh_token: newRefreshToken,
    };
  }

  // LOGOUT
  async logout(refreshToken: string) {
    if (refreshToken) {
      await this.redisClient.del(this.getRefreshTokenKey(refreshToken));
    }
    return { message: 'Đăng xuất thành công.' };
  }
}
