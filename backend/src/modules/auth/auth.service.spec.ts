import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { PartnersService } from '../partner/partners.service';
import { UserRole } from '../users/enums/user-role.enum';
import { UserStatus } from '../users/enums/user-status.enum';
import * as bcrypt from 'bcrypt';

jest.mock('ioredis', () => {
  const mRedis = jest.fn().mockImplementation(() => ({
    on: jest.fn(),
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    incr: jest.fn(),
    expire: jest.fn(),
    disconnect: jest.fn(),
  }));
  return { Redis: mRedis, default: mRedis };
});

describe('AuthService', () => {
  let service: AuthService;
  let usersService: jest.Mocked<Partial<UsersService>>;
  let jwtService: jest.Mocked<Partial<JwtService>>;
  let partnersService: jest.Mocked<Partial<PartnersService>>;
  let mockRedis: Record<string, jest.Mock>;

  beforeEach(async () => {
    mockRedis = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
      incr: jest.fn(),
      expire: jest.fn(),
      disconnect: jest.fn(),
    };

    usersService = {
      findByEmail: jest.fn(),
      findByEmailWithPassword: jest.fn(),
      findById: jest.fn(),
      findByIdWithPassword: jest.fn(),
      create: jest.fn(),
      updatePassword: jest.fn(),
    };

    jwtService = {
      sign: jest.fn().mockReturnValue('mock-jwt-token'),
      verify: jest.fn(),
    };

    partnersService = {
      createPartnerProfile: jest.fn(),
      getPartnerSummaryByUserId: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: jwtService },
        { provide: PartnersService, useValue: partnersService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    (service as any).redisClient = mockRedis;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  afterAll(async () => {
    service.onModuleDestroy();
  });

  describe('Đăng ký tài khoản (Register)', () => {
    it('phải từ chối đăng ký nếu email chưa được xác minh OTP trong Redis', async () => {
      mockRedis.get.mockResolvedValue(null);

      await expect(
        service.register('test@ecohabit.com', '123456', 'Nguyen Van A'),
      ).rejects.toThrow(BadRequestException);
    });

    it('phải đăng ký thành công khi email đã xác minh OTP và không trả passwordHash', async () => {
      mockRedis.get.mockResolvedValue('true');
      usersService.create!.mockResolvedValue({
        id: 'u-1',
        email: 'test@ecohabit.com',
        passwordHash: 'should-never-leak',
        fullName: 'Nguyen Van A',
        role: UserRole.USER,
      } as any);

      const res = await service.register('test@ecohabit.com', '123456', 'Nguyen Van A');

      expect(res.id).toBe('u-1');
      expect((res as any).passwordHash).toBeUndefined();
      expect(usersService.create).toHaveBeenCalled();
      expect(mockRedis.del).toHaveBeenCalledWith('verified:register:test@ecohabit.com');
    });
  });

  describe('Đăng nhập (Login) & Phân quyền Roles', () => {
    const password = 'SecretPassword123';
    let passwordHash: string;

    beforeAll(async () => {
      passwordHash = await bcrypt.hash(password, 10);
    });

    it('phải từ chối khi không tìm thấy email người dùng', async () => {
      usersService.findByEmailWithPassword!.mockResolvedValue(null);

      await expect(service.login('notfound@ecohabit.com', password)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('phải từ chối khi nhập sai mật khẩu', async () => {
      usersService.findByEmailWithPassword!.mockResolvedValue({
        id: 'u-1',
        email: 'user@ecohabit.com',
        passwordHash,
        status: UserStatus.ACTIVE,
        role: UserRole.USER,
      } as any);

      await expect(service.login('user@ecohabit.com', 'WrongPassword')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('phải chặn tài khoản bị khoá (LOCKED)', async () => {
      usersService.findByEmailWithPassword!.mockResolvedValue({
        id: 'u-1',
        email: 'locked@ecohabit.com',
        passwordHash,
        status: UserStatus.LOCKED,
        role: UserRole.USER,
      } as any);

      await expect(service.login('locked@ecohabit.com', password)).rejects.toThrow(
        'Tài khoản của bạn đã bị khoá.',
      );
    });

    it('phải chặn tài khoản bị cấm (BANNED)', async () => {
      usersService.findByEmailWithPassword!.mockResolvedValue({
        id: 'u-1',
        email: 'banned@ecohabit.com',
        passwordHash,
        status: UserStatus.BANNED,
        role: UserRole.USER,
      } as any);

      await expect(service.login('banned@ecohabit.com', password)).rejects.toThrow(
        'Tài khoản của bạn đã bị khoá.',
      );
    });

    it('phải đăng nhập thành công với vai trò USER thông thường', async () => {
      usersService.findByEmailWithPassword!.mockResolvedValue({
        id: 'u-1',
        email: 'user@ecohabit.com',
        passwordHash,
        fullName: 'Eco Citizen',
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
        pointsBalance: 150,
      } as any);

      const res = await service.login('user@ecohabit.com', password);

      expect(res.access_token).toBe('mock-jwt-token');
      expect(res.refresh_token).toBeDefined();
      expect(res.user.role).toBe(UserRole.USER);
      expect(jwtService.sign).toHaveBeenCalledWith(
        expect.objectContaining({ role: UserRole.USER, sub: 'u-1' }),
      );
    });

    it('phải đăng nhập thành công với vai trò ADMIN', async () => {
      usersService.findByEmailWithPassword!.mockResolvedValue({
        id: 'admin-1',
        email: 'admin@ecohabit.vn',
        passwordHash,
        fullName: 'Admin User',
        role: UserRole.ADMIN,
        status: UserStatus.ACTIVE,
        pointsBalance: 0,
      } as any);

      const res = await service.login('admin@ecohabit.vn', password);

      expect(res.user.role).toBe(UserRole.ADMIN);
      expect(jwtService.sign).toHaveBeenCalledWith(
        expect.objectContaining({ role: UserRole.ADMIN, sub: 'admin-1' }),
      );
    });

    it('phải chặn PARTNER khi hồ sơ còn đang chờ duyệt (PENDING)', async () => {
      usersService.findByEmailWithPassword!.mockResolvedValue({
        id: 'partner-1',
        email: 'partner@green.com',
        passwordHash,
        role: UserRole.PARTNER,
        status: UserStatus.ACTIVE,
      } as any);

      partnersService.getPartnerSummaryByUserId!.mockResolvedValue({
        approvalStatus: 'PENDING',
      } as any);

      await expect(service.login('partner@green.com', password)).rejects.toThrow(
        'Tài khoản đang chờ phê duyệt.',
      );
    });

    it('phải cho phép PARTNER đăng nhập khi đã được APPROVED', async () => {
      usersService.findByEmailWithPassword!.mockResolvedValue({
        id: 'partner-1',
        email: 'partner@green.com',
        passwordHash,
        fullName: 'Green Partner Co',
        role: UserRole.PARTNER,
        status: UserStatus.ACTIVE,
      } as any);

      partnersService.getPartnerSummaryByUserId!.mockResolvedValue({
        approvalStatus: 'APPROVED',
        organizationName: 'Green Partner Co',
      } as any);

      const res = await service.login('partner@green.com', password);

      expect(res.user.role).toBe(UserRole.PARTNER);
      expect(res.partnerProfile.approvalStatus).toBe('APPROVED');
    });
  });

  describe('Refresh Token & Logout', () => {
    it('phải từ chối refresh token không tồn tại hoặc đã hết hạn trong Redis', async () => {
      mockRedis.get.mockResolvedValue(null);

      await expect(service.refreshToken('invalid-or-expired-token')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('phải cấp mới access token và rotate refresh token khi token hợp lệ (lưu SHA-256 key)', async () => {
      mockRedis.get.mockResolvedValue('user-uuid-123');
      usersService.findById!.mockResolvedValue({
        id: 'user-uuid-123',
        email: 'user@ecohabit.com',
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
      } as any);

      const res = await service.refreshToken('valid-refresh-token');

      expect(res.access_token).toBe('mock-jwt-token');
      expect(res.refresh_token).toBeDefined();
      expect(res.refresh_token).not.toBe('valid-refresh-token');
      expect(mockRedis.del).toHaveBeenCalledWith(
        expect.stringMatching(/^refresh_token:[a-f0-9]{64}$/),
      );
      expect(mockRedis.set).toHaveBeenCalled();
    });

    it('phải xóa refresh token (hash SHA-256) khỏi Redis khi đăng xuất (Logout)', async () => {
      const res = await service.logout('some-token');

      expect(mockRedis.del).toHaveBeenCalledWith(
        expect.stringMatching(/^refresh_token:[a-f0-9]{64}$/),
      );
      expect(res.message).toBe('Đăng xuất thành công.');
    });
  });

  describe('OTP & Quên mật khẩu & Đổi mật khẩu', () => {
    it('sendOtp: phải chặn khi còn trong cooldown 60s', async () => {
      mockRedis.get.mockResolvedValue('1'); // isInCooldown = true
      await expect(service.sendOtp('test@ecohabit.com')).rejects.toThrow('Vui lòng đợi 60 giây');
    });

    it('sendOtp: phải chặn khi vượt quá 5 lần/ngày', async () => {
      mockRedis.get.mockResolvedValue(null);
      mockRedis.incr.mockResolvedValue(6); // dailyCount = 6
      await expect(service.sendOtp('test@ecohabit.com')).rejects.toThrow('Bạn đã vượt quá giới hạn 5 lần');
    });

    it('sendOtp: phải từ chối nếu email đã đăng ký', async () => {
      mockRedis.get.mockResolvedValue(null);
      mockRedis.incr.mockResolvedValue(1);
      usersService.findByEmail!.mockResolvedValue({ id: 'u-1' } as any);

      await expect(service.sendOtp('test@ecohabit.com')).rejects.toThrow('Email này đã được đăng ký');
    });

    it('sendOtp: tạo mã OTP và gửi mail thành công', async () => {
      mockRedis.get.mockResolvedValue(null);
      mockRedis.incr.mockResolvedValue(1);
      usersService.findByEmail!.mockResolvedValue(null);

      const sendMailMock = jest.fn().mockResolvedValue({});
      (service as any).transporter = { sendMail: sendMailMock, close: jest.fn() };

      const res = await service.sendOtp('new@ecohabit.com');
      expect(res.message).toContain('Mã OTP đã được gửi');
      expect(mockRedis.set).toHaveBeenCalled();
      expect(sendMailMock).toHaveBeenCalled();
    });

    it('verifyOtp: chặn khi nhập sai quá 5 lần', async () => {
      mockRedis.get.mockResolvedValueOnce('5'); // attempts
      await expect(service.verifyOtp('test@ecohabit.com', '123456')).rejects.toThrow('Bạn đã nhập sai quá số lần quy định');
      expect(mockRedis.del).toHaveBeenCalledWith('otp:email:test@ecohabit.com');
    });

    it('verifyOtp: báo lỗi khi OTP không tồn tại hoặc hết hạn', async () => {
      mockRedis.get.mockResolvedValueOnce('0'); // attempts
      mockRedis.get.mockResolvedValueOnce(null); // hashedOtp
      await expect(service.verifyOtp('test@ecohabit.com', '123456')).rejects.toThrow('Mã OTP đã hết hạn hoặc không tồn tại');
    });

    it('verifyOtp: báo lỗi khi OTP không khớp', async () => {
      mockRedis.get.mockResolvedValueOnce('0');
      const hash = await bcrypt.hash('654321', 10);
      mockRedis.get.mockResolvedValueOnce(hash);

      await expect(service.verifyOtp('test@ecohabit.com', '111111')).rejects.toThrow('Mã OTP không chính xác');
      expect(mockRedis.incr).toHaveBeenCalled();
    });

    it('verifyOtp: xác thực thành công và lưu verified key theo đúng mục đích', async () => {
      mockRedis.get.mockResolvedValueOnce('0');
      const hash = await bcrypt.hash('123456', 10);
      mockRedis.get.mockResolvedValueOnce(hash);
      mockRedis.get.mockResolvedValueOnce('register');

      const res = await service.verifyOtp('test@ecohabit.com', '123456');
      expect(res.message).toContain('Xác thực OTP thành công');
      expect(mockRedis.set).toHaveBeenCalledWith('verified:register:test@ecohabit.com', 'true', 'EX', 300);
    });

    it('registerPartner: tạo tài khoản đối tác thành công khi email đã xác minh', async () => {
      mockRedis.get.mockResolvedValue('true');
      usersService.create!.mockResolvedValue({ id: 'p-1', role: UserRole.PARTNER } as any);
      partnersService.createPartnerProfile!.mockResolvedValue({} as any);

      const res = await service.registerPartner({
        email: 'partner@green.vn',
        password: 'password123',
        organizationName: 'Green Org',
        contactPerson: 'Mr Green',
        contactPhone: '0901234567',
      } as any);

      expect(res.message).toContain('Đăng ký đối tác thành công');
      expect(partnersService.createPartnerProfile).toHaveBeenCalled();
    });

    it('sendPasswordResetOtp: gửi mã khôi phục khi email tồn tại', async () => {
      mockRedis.get.mockResolvedValue(null);
      mockRedis.incr.mockResolvedValue(1);
      usersService.findByEmail!.mockResolvedValue({ id: 'u-1', email: 'user@test.com' } as any);

      const sendMailMock = jest.fn().mockResolvedValue({});
      (service as any).transporter = { sendMail: sendMailMock, close: jest.fn() };

      const res = await service.sendPasswordResetOtp('user@test.com');
      expect(res.message).toContain('Mã OTP khôi phục mật khẩu đã được gửi');
    });

    it('resetPassword: đổi mật khẩu thành công khi verified', async () => {
      mockRedis.get.mockResolvedValue('true');
      usersService.findByEmail!.mockResolvedValue({ id: 'u-1', email: 'user@test.com' } as any);
      usersService.updatePassword!.mockResolvedValue({} as any);

      const res = await service.resetPassword('user@test.com', 'newPassword123');
      expect(res.message).toContain('Mật khẩu đã được đặt lại thành công');
      expect(usersService.updatePassword).toHaveBeenCalled();
    });

    it('getProfile & updateProfile', async () => {
      usersService.findById!.mockResolvedValue({
        id: 'u-1',
        email: 'u1@test.com',
        fullName: 'Test User',
        pointsBalance: 100,
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
      } as any);

      const profile = await service.getProfile('u-1');
      expect(profile.id).toBe('u-1');
      expect(profile.fullName).toBe('Test User');

      (usersService as any).updateProfile = jest.fn().mockResolvedValue({
        id: 'u-1',
        email: 'u1@test.com',
        fullName: 'Updated Name',
        pointsBalance: 100,
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
      });

      const updated = await service.updateProfile('u-1', { fullName: 'Updated Name' } as any);
      expect(updated.fullName).toBe('Updated Name');
    });

    it('generatePersonalQr: sinh QR token có hạn 5 phút', async () => {
      const res = await service.generatePersonalQr('user-123');
      expect(res.qrToken).toBe('mock-jwt-token');
      expect(jwtService.sign).toHaveBeenCalledWith(
        { sub: 'user-123', type: 'PERSONAL_QR' },
        { expiresIn: '5m' },
      );
    });
  });
});
