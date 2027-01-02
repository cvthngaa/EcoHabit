import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadgesService } from './badges.service';
import { Badge } from './entities/badge.entity';
import { UserBadge } from './entities/user-badge.entity';
import { QuizAttempt } from '../quiz/entities/quiz-attempt.entity';
import { TrashClassification } from '../ai/entities/trash-classification.entity';
import { DropoffTransaction } from '../locations/entities/dropoff-transaction.entity';
import { User } from '../users/entities/user.entity';
import { BadgeConditionType } from './enums/badge-condition-type.enum';

describe('BadgesService', () => {
  let service: BadgesService;
  let badgeRepo: any;
  let userBadgeRepo: any;
  let quizAttemptRepo: any;
  let classificationRepo: any;
  let dropoffRepo: any;
  let userRepo: any;

  beforeEach(async () => {
    badgeRepo = {
      find: jest.fn(),
      findOne: jest.fn(),
    };

    userBadgeRepo = {
      find: jest.fn(),
      query: jest.fn().mockResolvedValue([]),
    };

    quizAttemptRepo = {
      count: jest.fn().mockResolvedValue(0),
    };

    classificationRepo = {
      count: jest.fn().mockResolvedValue(0),
    };

    dropoffRepo = {
      count: jest.fn().mockResolvedValue(0),
    };

    userRepo = {
      findOne: jest.fn().mockResolvedValue({ pointsBalance: 100 }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BadgesService,
        { provide: getRepositoryToken(Badge), useValue: badgeRepo },
        { provide: getRepositoryToken(UserBadge), useValue: userBadgeRepo },
        { provide: getRepositoryToken(QuizAttempt), useValue: quizAttemptRepo },
        { provide: getRepositoryToken(TrashClassification), useValue: classificationRepo },
        { provide: getRepositoryToken(DropoffTransaction), useValue: dropoffRepo },
        { provide: getRepositoryToken(User), useValue: userRepo },
      ],
    }).compile();

    service = module.get<BadgesService>(BadgesService);
  });

  it('getAllBadges: lấy toàn bộ danh sách huy hiệu đang active', async () => {
    badgeRepo.find.mockResolvedValue([
      { id: 'b-1', code: 'FIRST_SCAN', name: 'Chiến binh xanh', isActive: true },
    ]);

    const badges = await service.getAllBadges();
    expect(badges.length).toBe(1);
    expect(badges[0].code).toBe('FIRST_SCAN');
  });

  it('getMyBadges: trả về tiến độ và trạng thái isEarned của từng huy hiệu', async () => {
    badgeRepo.find.mockResolvedValue([
      {
        id: 'b-1',
        code: 'QUIZ_MASTER',
        conditionType: BadgeConditionType.QUIZ_COMPLETED_COUNT,
        threshold: 5,
        isActive: true,
      },
    ]);
    userBadgeRepo.find.mockResolvedValue([]);
    quizAttemptRepo.count.mockResolvedValue(3); // Đã làm 3 quiz

    const res = await service.getMyBadges('u-1');
    expect(res.length).toBe(1);
    expect(res[0].isEarned).toBe(false);
    expect(res[0].progress).toBe(3);
    expect(res[0].threshold).toBe(5);
  });

  it('evaluateUserBadges: tự động trao huy hiệu khi đạt ngưỡng (threshold)', async () => {
    badgeRepo.find.mockResolvedValue([
      {
        id: 'b-points',
        code: 'POINTS_100',
        conditionType: BadgeConditionType.POINTS_BALANCE_REACHED,
        threshold: 100,
        isActive: true,
      },
    ]);
    userBadgeRepo.find.mockResolvedValue([]); // Chưa có huy hiệu này
    userRepo.findOne.mockResolvedValue({ pointsBalance: 150 }); // Đạt 150 >= 100

    await service.evaluateUserBadges('u-1');
    expect(userBadgeRepo.query).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO user_badges'),
      ['u-1', 'b-points'],
    );
  });
  it('evaluateUserBadges: huy hiệu kết hợp chỉ trao khi đủ mọi điều kiện', async () => {
    badgeRepo.find.mockResolvedValue([
      {
        id: 'b-combo',
        code: 'GREEN_ALL_ROUNDER',
        conditionType: BadgeConditionType.QUIZ_COMPLETED_COUNT,
        threshold: 3,
        conditions: [
          { type: BadgeConditionType.QUIZ_COMPLETED_COUNT, threshold: 5 },
          { type: BadgeConditionType.CLASSIFICATION_COUNT, threshold: 10 },
          { type: BadgeConditionType.DROPOFF_CONFIRMED_COUNT, threshold: 3 },
        ],
        isActive: true,
      },
    ]);
    userBadgeRepo.find.mockResolvedValue([]);
    quizAttemptRepo.count.mockResolvedValue(5);
    classificationRepo.count.mockResolvedValue(10);
    dropoffRepo.count.mockResolvedValue(2);

    await service.evaluateUserBadges('u-1');
    expect(userBadgeRepo.query).not.toHaveBeenCalled();

    dropoffRepo.count.mockResolvedValue(3);
    await service.evaluateUserBadges('u-1');
    expect(userBadgeRepo.query).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO user_badges'),
      ['u-1', 'b-combo'],
    );
  });
});

