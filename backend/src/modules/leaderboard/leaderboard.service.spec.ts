import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { LeaderboardService } from './leaderboard.service';
import { PointTransaction } from '../points/entities/point-transaction.entity';
import { User } from '../users/entities/user.entity';

describe('LeaderboardService', () => {
  let service: LeaderboardService;
  let txRepo: any;
  let userRepo: any;

  beforeEach(async () => {
    txRepo = {
      query: jest.fn(),
    };

    userRepo = {
      query: jest.fn(),
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LeaderboardService,
        { provide: getRepositoryToken(PointTransaction), useValue: txRepo },
        { provide: getRepositoryToken(User), useValue: userRepo },
      ],
    }).compile();

    service = module.get<LeaderboardService>(LeaderboardService);
  });

  describe('getLeaderboard', () => {
    it('lấy bảng xếp hạng all_time và đánh dấu isMe chính xác', async () => {
      userRepo.query.mockResolvedValue([
        { user_id: 'u-1', full_name: 'Eco Leader', avatar_url: null, points: '500' },
        { user_id: 'u-2', full_name: 'Green Citizen', avatar_url: 'avatar.jpg', points: '300' },
      ]);

      const board = await service.getLeaderboard('u-2', 'all_time', 10);
      expect(board.length).toBe(2);
      expect(board[0].rank).toBe(1);
      expect(board[0].isMe).toBe(false);
      expect(board[1].rank).toBe(2);
      expect(board[1].isMe).toBe(true);
      expect(board[1].points).toBe(300);
    });

    it('lấy bảng xếp hạng weekly thông qua txRepo', async () => {
      txRepo.query.mockResolvedValue([
        { user_id: 'u-weekly', full_name: 'Weekly Top', avatar_url: null, points: '120' },
      ]);

      const board = await service.getLeaderboard('u-other', 'weekly', 10);
      expect(board.length).toBe(1);
      expect(board[0].points).toBe(120);
      expect(txRepo.query).toHaveBeenCalled();
    });
  });

  describe('getMyRank', () => {
    it('trả về rank và điểm của user trong top 500', async () => {
      userRepo.query.mockResolvedValue([
        { user_id: 'u-top', full_name: 'Top 1', points: '1000' },
        { user_id: 'u-me', full_name: 'Me', points: '800' },
      ]);

      const myRank = await service.getMyRank('u-me', 'all_time');
      expect(myRank.rank).toBe(2);
      expect(myRank.points).toBe(800);
    });

    it('trả về rank: null nếu user chưa có thứ hạng nhưng vẫn lấy được điểm', async () => {
      userRepo.query.mockResolvedValue([]);
      userRepo.findOne.mockResolvedValue({ pointsBalance: 25 });

      const myRank = await service.getMyRank('u-unranked', 'all_time');
      expect(myRank.rank).toBeNull();
      expect(myRank.points).toBe(25);
    });
  });
});

