import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';

describe('UsersService', () => {
  let service: UsersService;
  let userRepo: any;

  beforeEach(async () => {
    userRepo = {
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn().mockImplementation((dto) => dto),
      save: jest.fn().mockImplementation((dto) => Promise.resolve({ id: 'u-1', ...dto })),
      update: jest.fn().mockResolvedValue({ affected: 1 }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getRepositoryToken(User), useValue: userRepo },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('create & findByEmail & findById', async () => {
    const user = await service.create({ email: 'test@user.com' });
    expect(user.email).toBe('test@user.com');

    userRepo.findOne.mockResolvedValueOnce({ id: 'u-1', email: 'test@user.com' });
    const foundEmail = await service.findByEmail('test@user.com');
    expect(foundEmail?.id).toBe('u-1');

    userRepo.findOne.mockResolvedValueOnce({ id: 'u-1' });
    const foundId = await service.findById('u-1');
    expect(foundId?.id).toBe('u-1');
  });

  it('updatePassword & updatePoints', async () => {
    await service.updatePassword('u-1', 'new-hash');
    expect(userRepo.update).toHaveBeenCalledWith('u-1', { passwordHash: 'new-hash' });

    await service.updatePoints('u-1', 250);
    expect(userRepo.update).toHaveBeenCalledWith('u-1', { pointsBalance: 250 });
  });

  it('updateProfile: cập nhật thông tin cá nhân', async () => {
    userRepo.findOne.mockResolvedValueOnce({ id: 'u-1', fullName: 'Old Name' });

    const updated = await service.updateProfile('u-1', {
      fullName: 'New Valid Name',
      avatarUrl: 'https://avatar.png',
      dateOfBirth: '2000-01-01',
    });

    expect(updated.fullName).toBe('New Valid Name');
    expect(userRepo.save).toHaveBeenCalled();
  });

  it('updateProfile: ném BadRequestException nếu tên rỗng', async () => {
    userRepo.findOne.mockResolvedValueOnce({ id: 'u-1' });

    await expect(
      service.updateProfile('u-1', { fullName: '   ' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('updateProfile: ném NotFoundException nếu user không tồn tại', async () => {
    userRepo.findOne.mockResolvedValueOnce(null);

    await expect(
      service.updateProfile('not-found', { fullName: 'Name' }),
    ).rejects.toThrow(NotFoundException);
  });
});

