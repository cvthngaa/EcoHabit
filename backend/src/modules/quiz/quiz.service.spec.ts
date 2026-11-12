import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { QuizService } from './quiz.service';
import { QuizQuestion } from './entities/quiz-question.entity';
import { QuizAttempt } from './entities/quiz-attempt.entity';
import { QuizAttemptAnswer } from './entities/quiz-attempt-answer.entity';
import { DailyQuizSet } from './entities/daily-quiz-set.entity';
import { DailyQuizSetQuestion } from './entities/daily-quiz-set-question.entity';
import { PointsService } from '../points/points.service';
import { GeminiService } from '../gemini/gemini.service';
import { FraudService } from '../fraud/fraud.service';
import { BadgesService } from '../badges/badges.service';

describe('QuizService', () => {
  let service: QuizService;
  let questionRepo: any;
  let attemptRepo: any;
  let attemptAnswerRepo: any;
  let dailyQuizSetRepo: any;
  let dailyQuizSetQuestionRepo: any;
  let pointsService: any;
  let fraudService: any;
  let badgesService: any;

  beforeEach(async () => {
    questionRepo = {
      createQueryBuilder: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
    };

    attemptRepo = {
      findOne: jest.fn(),
      findAndCount: jest.fn(),
      create: jest.fn().mockImplementation((dto) => ({ id: 'att-1', ...dto })),
      save: jest.fn().mockImplementation((dto) => Promise.resolve({ id: 'att-1', ...dto })),
    };

    attemptAnswerRepo = {
      create: jest.fn().mockImplementation((dto) => dto),
    };

    dailyQuizSetRepo = {
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn().mockImplementation((dto) => dto),
      save: jest.fn().mockImplementation((dto) => Promise.resolve({ id: 'set-1', ...dto })),
    };

    dailyQuizSetQuestionRepo = {
      find: jest.fn(),
      create: jest.fn().mockImplementation((dto) => dto),
      save: jest.fn().mockImplementation((dto) => Promise.resolve(dto)),
    };

    pointsService = {
      getRulePoints: jest.fn().mockImplementation((code, defaultPts) => Promise.resolve(defaultPts)),
      addPoint: jest.fn().mockResolvedValue({ balanceAfter: 120 }),
    };

    fraudService = {
      checkQuizAbuse: jest.fn().mockResolvedValue(undefined),
    };

    badgesService = {
      evaluateUserBadges: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        QuizService,
        { provide: getRepositoryToken(QuizQuestion), useValue: questionRepo },
        { provide: getRepositoryToken(QuizAttempt), useValue: attemptRepo },
        { provide: getRepositoryToken(QuizAttemptAnswer), useValue: attemptAnswerRepo },
        { provide: getRepositoryToken(DailyQuizSet), useValue: dailyQuizSetRepo },
        { provide: getRepositoryToken(DailyQuizSetQuestion), useValue: dailyQuizSetQuestionRepo },
        { provide: PointsService, useValue: pointsService },
        { provide: GeminiService, useValue: {} },
        { provide: FraudService, useValue: fraudService },
        { provide: BadgesService, useValue: badgesService },
      ],
    }).compile();

    service = module.get<QuizService>(QuizService);
  });

  describe('getDailyQuiz', () => {
    it('trả về trạng thái completed nếu user đã hoàn thành quiz trong ngày', async () => {
      dailyQuizSetRepo.find.mockResolvedValue([
        { id: 'set-1', topicId: 'recycle-101', topicTitle: 'Tái chế nhựa', icon: 'plastic' },
      ]);
      attemptRepo.findOne.mockResolvedValue({
        id: 'att-1',
        score: 3,
        totalQuestions: 3,
        pointsEarned: 30,
        createdAt: new Date(),
      });

      const res = await service.getDailyQuiz('user-1');
      expect(res.length).toBe(1);
      expect(res[0].completed).toBe(true);
      expect(res[0].score).toBe(3);
    });
  });

  describe('submitDailyQuiz', () => {
    it('báo lỗi nếu topicId không hợp lệ', async () => {
      dailyQuizSetRepo.find.mockResolvedValue([
        { id: 'set-1', topicId: 'valid-topic', topicTitle: 'Valid' },
      ]);

      await expect(
        service.submitDailyQuiz('user-1', 'invalid-topic', [0, 1]),
      ).rejects.toThrow(BadRequestException);
    });

    it('tính đúng số câu đúng, cộng điểm và đánh giá huy hiệu', async () => {
      dailyQuizSetRepo.find.mockResolvedValue([
        { id: 'set-1', topicId: 'plastic-topic', topicTitle: 'Nhựa' },
      ]);

      const mockQuestions = [
        {
          id: 'q-1',
          content: 'Chai nhựa thuộc nhóm nào?',
          difficulty: 'easy',
          explanation: 'Chai PET có thể tái chế',
          options: [
            { content: 'Tái chế', isCorrect: true, sortOrder: 0 },
            { content: 'Hữu cơ', isCorrect: false, sortOrder: 1 },
          ],
        },
      ];

      (service as any).getQuestionsForDailyTopic = jest.fn().mockResolvedValue(mockQuestions);
      attemptRepo.findOne.mockResolvedValue(null); // Chưa làm trước đó

      const res = await service.submitDailyQuiz('user-1', 'plastic-topic', [0]); // chọn đáp án 0 (đúng)

      expect(res.score).toBe(1);
      expect(res.total).toBe(1);
      expect(res.pointsEarned).toBe(10);
      expect(pointsService.addPoint).toHaveBeenCalled();
      expect(badgesService.evaluateUserBadges).toHaveBeenCalledWith('user-1');
    });

    it('không cộng điểm lặp lại nếu đã được thưởng hôm nay và cảnh báo fraud abuse', async () => {
      dailyQuizSetRepo.find.mockResolvedValue([
        { id: 'set-1', topicId: 'plastic-topic', topicTitle: 'Nhựa' },
      ]);

      const mockQuestions = [
        {
          id: 'q-1',
          content: 'Test',
          difficulty: 'easy',
          options: [{ content: 'A', isCorrect: true, sortOrder: 0 }],
        },
      ];

      (service as any).getQuestionsForDailyTopic = jest.fn().mockResolvedValue(mockQuestions);
      attemptRepo.findOne.mockResolvedValue({ id: 'att-old', isRewarded: true }); // Đã làm & nhận thưởng

      const res = await service.submitDailyQuiz('user-1', 'plastic-topic', [0]);

      expect(res.pointsEarned).toBe(0);
      expect(fraudService.checkQuizAbuse).toHaveBeenCalledWith('user-1', 'plastic-topic');
    });
  });

  describe('Lịch sử làm quiz', () => {
    it('getQuizHistory: phân trang lịch sử làm bài', async () => {
      attemptRepo.findAndCount.mockResolvedValue([[ { id: 'att-1' } ], 1]);
      const res = await service.getQuizHistory('user-1', { page: 1, limit: 10 } as any);
      expect(res.data.length).toBe(1);
      expect(res.meta.total).toBe(1);
    });

    it('getAttemptDetail: trả về chi tiết hoặc ném NotFoundException', async () => {
      attemptRepo.findOne.mockResolvedValueOnce({ id: 'att-1', answers: [] });
      const detail = await service.getAttemptDetail('user-1', 'att-1');
      expect(detail.id).toBe('att-1');

      attemptRepo.findOne.mockResolvedValueOnce(null);
      await expect(service.getAttemptDetail('user-1', 'not-exist')).rejects.toThrow(NotFoundException);
    });
  });
});

