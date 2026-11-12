import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { DataSource, Repository } from 'typeorm';
import axios from 'axios';
import { v2 as cloudinary } from 'cloudinary';
import { AiService } from './ai.service';
import { TrashClassification } from './entities/trash-classification.entity';
import { AiFeedback } from './entities/ai-feedback.entity';
import { PointsService } from '../points/points.service';
import { FraudService } from '../fraud/fraud.service';
import { AuditService } from '../audit/audit.service';
import { LocationsService } from '../locations/locations.service';
import { BadgesService } from '../badges/badges.service';
import { WasteType } from './enums/waste-type.enum';
import { BinType } from './enums/bin-type.enum';
import { ClassificationStatus } from './enums/classification-status.enum';

jest.mock('axios');
jest.mock('cloudinary', () => ({
  v2: {
    config: jest.fn(),
    uploader: {
      upload_stream: jest.fn(),
    },
  },
}));

describe('AiService', () => {
  let service: AiService;
  let classificationRepo: jest.Mocked<Partial<Repository<TrashClassification>>>;
  let feedbackRepo: jest.Mocked<Partial<Repository<AiFeedback>>>;
  let pointsService: jest.Mocked<Partial<PointsService>>;
  let fraudService: jest.Mocked<Partial<FraudService>>;
  let auditService: jest.Mocked<Partial<AuditService>>;
  let locationsService: jest.Mocked<Partial<LocationsService>>;
  let badgesService: jest.Mocked<Partial<BadgesService>>;
  let dataSource: any;

  beforeEach(async () => {
    classificationRepo = {
      create: jest.fn().mockImplementation((dto) => ({ id: 'classif-123', ...dto })),
      save: jest.fn().mockImplementation((entity) => Promise.resolve({ id: 'classif-123', ...entity })),
      findOne: jest.fn(),
      findAndCount: jest.fn(),
    };

    feedbackRepo = {
      create: jest.fn().mockImplementation((dto) => dto),
      save: jest.fn().mockImplementation((dto) => Promise.resolve(dto)),
    };

    pointsService = {
      addPoint: jest.fn().mockResolvedValue({ balance_after: 150 } as any),
      getBalanceByUserId: jest.fn().mockResolvedValue(100),
      getRulePoints: jest.fn().mockResolvedValue(20),
      listTransactions: jest.fn().mockResolvedValue({ data: [] }),
    };

    fraudService = {
      checkAiClassificationAbuse: jest.fn().mockResolvedValue(undefined),
    };

    auditService = {
      log: jest.fn().mockResolvedValue(undefined),
    };

    locationsService = {
      findNearest: jest.fn().mockResolvedValue(null),
    };

    badgesService = {
      evaluateUserBadges: jest.fn().mockResolvedValue(undefined),
    };

    const mockManager = {
      query: jest.fn().mockResolvedValue([]), // SELECT 1 FROM point_transactions...
      save: jest.fn().mockImplementation((entity) => Promise.resolve({ id: 'saved-tx', ...entity })),
    };

    dataSource = {
      transaction: jest.fn().mockImplementation((cb) => cb(mockManager)),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AiService,
        { provide: getRepositoryToken(TrashClassification), useValue: classificationRepo },
        { provide: getRepositoryToken(AiFeedback), useValue: feedbackRepo },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockImplementation((key: string) => {
              if (key === 'AI_SERVICE_URL') return 'http://localhost:8000';
              return 'mock_value';
            }),
          },
        },
        { provide: PointsService, useValue: pointsService },
        { provide: FraudService, useValue: fraudService },
        { provide: AuditService, useValue: auditService },
        { provide: LocationsService, useValue: locationsService },
        { provide: BadgesService, useValue: badgesService },
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();

    service = module.get<AiService>(AiService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Xử lý khi AI Service gặp sự cố (Timeout hoặc Error)', () => {
    it('phải trả về isOverloaded = true khi cả Cloudinary hoặc AI Service đều lỗi/timeout', async () => {
      // Mock Cloudinary upload lỗi timeout
      (cloudinary.uploader.upload_stream as jest.Mock).mockImplementation((opts, cb) => {
        return {
          end: () => cb(new Error('Cloudinary timeout')),
        };
      });

      const mockFile: any = { buffer: Buffer.from('fake-data') };
      const res = await service.classifyImage(mockFile, 'user-1');

      expect(res.isOverloaded).toBe(true);
      expect(res.classificationId).toBeNull();
      expect(res.message).toContain('Hệ thống AI đang quá tải');
    });

    it('phải thử fallback sang endpoint /predict khi /predict-url bị lỗi và báo quá tải nếu cả 2 đều fail', async () => {
      // Mock Cloudinary upload thành công
      (cloudinary.uploader.upload_stream as jest.Mock).mockImplementation((opts, cb) => {
        return {
          end: () => cb(null, { secure_url: 'https://cloudinary.com/test.jpg' }),
        };
      });

      // Cả 2 lần axios post đều reject (timeout)
      (axios.post as jest.Mock)
        .mockRejectedValueOnce(new Error('predict-url timeout'))
        .mockRejectedValueOnce(new Error('predict fallback timeout'));

      const mockFile: any = {
        buffer: Buffer.from('fake-data'),
        originalname: 'test.jpg',
        mimetype: 'image/jpeg',
      };
      const res = await service.classifyImage(mockFile, 'user-1');

      expect(res.isOverloaded).toBe(true);
      expect(res.message).toContain('Hệ thống AI đang quá tải');
    });

    it('phải trả về thông báo phù hợp khi AI Service phản hồi nhưng không tìm thấy rác trong ảnh', async () => {
      (cloudinary.uploader.upload_stream as jest.Mock).mockImplementation((opts, cb) => {
        return {
          end: () => cb(null, { secure_url: 'https://cloudinary.com/empty.jpg' }),
        };
      });

      (axios.post as jest.Mock).mockResolvedValueOnce({
        data: { success: true, detections: [] }, // không có rác
      });

      const mockFile: any = { buffer: Buffer.from('fake-data') };
      const res = await service.classifyImage(mockFile, 'user-1');

      expect(res.isOverloaded).toBe(false);
      expect(res.message).toContain('Không nhận diện được rác thải rõ ràng nào');
      expect(res.results).toEqual([]);
    });
  });

  describe('Cộng điểm theo độ tin cậy Confidence (Ngưỡng 0.7)', () => {
    it('phải cộng điểm khi độ tin cậy >= 0.7 (High Confidence)', async () => {
      (cloudinary.uploader.upload_stream as jest.Mock).mockImplementation((opts, cb) => {
        return {
          end: () => cb(null, { secure_url: 'https://cloudinary.com/plastic.jpg' }),
        };
      });

      (axios.post as jest.Mock).mockResolvedValueOnce({
        data: {
          success: true,
          detections: [
            {
              label: 'Plastic',
              displayLabel: 'Nhựa',
              confidence: 0.85, // >= 0.7
              wasteType: 'PLASTIC',
              suggestedBin: 'BIN',
              instruction: 'Rửa sạch trước khi tái chế',
              boundingBox: [0.1, 0.1, 0.5, 0.5],
            },
          ],
        },
      });

      const mockFile: any = { buffer: Buffer.from('fake-data') };
      const res = await service.classifyImage(mockFile, 'user-1');

      expect(res.results[0].requiresReview).toBe(false);
      expect(res.results[0].pointsEarned).toBeGreaterThan(0);
      expect(pointsService.addPoint).toHaveBeenCalled();
    });

    it('KHÔNG ĐƯỢC cộng điểm khi độ tin cậy < 0.7 (Low Confidence) và chuyển sang PENDING', async () => {
      (cloudinary.uploader.upload_stream as jest.Mock).mockImplementation((opts, cb) => {
        return {
          end: () => cb(null, { secure_url: 'https://cloudinary.com/unclear.jpg' }),
        };
      });

      (axios.post as jest.Mock).mockResolvedValueOnce({
        data: {
          success: true,
          detections: [
            {
              label: 'Plastic',
              displayLabel: 'Nhựa',
              confidence: 0.55, // < 0.7
              wasteType: 'PLASTIC',
              suggestedBin: 'BIN',
              instruction: 'Chưa chắc chắn',
            },
          ],
        },
      });

      const mockFile: any = { buffer: Buffer.from('fake-data') };
      const res = await service.classifyImage(mockFile, 'user-1');

      expect(res.results[0].requiresReview).toBe(true);
      expect(res.results[0].pointsEarned).toBe(0);
      expect(pointsService.addPoint).not.toHaveBeenCalled();
    });
  });

  describe('User Feedback & Admin Review', () => {
    it('submitFeedback: gửi phản hồi từ user và cập nhật trạng thái phân loại', async () => {
      classificationRepo.findOne!.mockResolvedValue({ id: 'cls-1' } as any);
      (classificationRepo as any).update = jest.fn().mockResolvedValue({});

      const res = await service.submitFeedback('cls-1', 'user-1', {
        isCorrect: true,
        note: 'Đúng là chai nhựa',
      } as any);

      expect(res.message).toContain('Cảm ơn bạn đã phản hồi');
      expect(feedbackRepo.save).toHaveBeenCalled();
      expect(classificationRepo.update).toHaveBeenCalledWith('cls-1', {
        status: ClassificationStatus.REVIEWED,
      });
    });

    it('getHistory: lấy lịch sử phân loại của user', async () => {
      classificationRepo.findAndCount!.mockResolvedValue([[ { id: 'c-1' } as any ], 1]);

      const res = await service.getHistory('user-1', 10, 1);
      expect(res.data.length).toBe(1);
      expect(res.total).toBe(1);
    });

    it('reviewClassification: admin APPROVE duyệt kết quả và cộng điểm', async () => {
      const mockClassif = {
        id: 'cls-1',
        predictedWasteType: WasteType.PLASTIC,
        status: ClassificationStatus.PENDING,
        user: { id: 'u-1' },
      };
      classificationRepo.findOne!.mockResolvedValue(mockClassif as any);

      const res = await service.reviewClassification('cls-1', 'admin-1', 'admin@ecohabit.vn', {
        action: 'APPROVE' as any,
      });

      expect(res.status).toBe(ClassificationStatus.SUCCESS);
      expect(pointsService.addPoint).toHaveBeenCalled();
      expect(auditService.log).toHaveBeenCalled();
    });

    it('reviewClassification: admin REJECT từ chối kết quả', async () => {
      const mockClassif = {
        id: 'cls-2',
        predictedWasteType: WasteType.OTHER,
        status: ClassificationStatus.PENDING,
        user: { id: 'u-2' },
      };
      classificationRepo.findOne!.mockResolvedValue(mockClassif as any);

      const res = await service.reviewClassification('cls-2', 'admin-1', 'admin@ecohabit.vn', {
        action: 'REJECT' as any,
      });

      expect(res.status).toBe(ClassificationStatus.FAILED);
    });
  });
});
