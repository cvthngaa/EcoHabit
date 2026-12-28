import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { GeminiService } from './gemini.service';

jest.mock('axios');

describe('GeminiService', () => {
  let service: GeminiService;
  let configService: any;

  beforeEach(async () => {
    configService = {
      get: jest.fn().mockImplementation((key: string) => {
        if (key === 'GEMINI_API_KEY') return 'mock-gemini-key';
        if (key === 'GEMINI_MODEL') return 'gemini-1.5-flash';
        return null;
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GeminiService,
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get<GeminiService>(GeminiService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getDailyTip', () => {
    it('trả về mẹo sinh từ Gemini AI khi gọi API thành công', async () => {
      (axios.post as jest.Mock).mockResolvedValueOnce({
        data: {
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      title: 'Giảm đồ nhựa một lần',
                      content: 'Hãy mang theo túi vải khi đi chợ',
                      emoji: '🌱',
                    }),
                  },
                ],
              },
            },
          ],
        },
      });

      const tip = await service.getDailyTip();
      expect(tip.source).toBe('gemini');
      expect(tip.title).toBe('Giảm đồ nhựa một lần');
      expect(tip.emoji).toBe('🌱');
    });

    it('fallback sang mẹo có sẵn trong hệ thống khi Gemini API gặp lỗi hoặc timeout', async () => {
      (axios.post as jest.Mock).mockRejectedValue(new Error('Network Timeout'));

      const tip = await service.getDailyTip();
      expect(tip.source).toBe('fallback');
      expect(tip.title).toBeDefined();
      expect(tip.content).toBeDefined();
    });

    it('fallback ngay lập tức khi không có cấu hình GEMINI_API_KEY', async () => {
      configService.get.mockReturnValue(null);

      const tip = await service.getDailyTip();
      expect(tip.source).toBe('fallback');
      expect(axios.post).not.toHaveBeenCalled();
    });
  });
});

