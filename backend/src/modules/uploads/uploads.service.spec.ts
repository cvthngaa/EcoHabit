import { Test, TestingModule } from '@nestjs/testing';
import { UploadsService } from './uploads.service';
import { UploadsController } from './uploads.controller';
import { v2 as cloudinary } from 'cloudinary';

jest.mock('cloudinary', () => ({
  v2: {
    config: jest.fn(),
    uploader: {
      upload: jest.fn(),
    },
  },
}));

describe('UploadsModule (Service & Controller)', () => {
  let service: UploadsService;
  let controller: UploadsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UploadsController],
      providers: [UploadsService],
    }).compile();

    service = module.get<UploadsService>(UploadsService);
    controller = module.get<UploadsController>(UploadsController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('Service phải upload ảnh lên Cloudinary và trả về secure_url', async () => {
    const mockFile: any = {
      path: '/tmp/test-image.jpg',
      originalname: 'test-image.jpg',
      mimetype: 'image/jpeg',
    };

    (cloudinary.uploader.upload as jest.Mock).mockResolvedValue({
      secure_url: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
      public_id: 'sample_id_123',
    });

    const result = await service.uploadImage(mockFile);

    expect(cloudinary.uploader.upload).toHaveBeenCalledWith('/tmp/test-image.jpg');
    expect(result.url).toBe('https://res.cloudinary.com/demo/image/upload/sample.jpg');
    expect(result.public_id).toBe('sample_id_123');
  });

  it('Controller phải gọi Service và trả về response { success: true, url: ... }', async () => {
    const mockFile: any = {
      path: '/tmp/avatar.png',
      mimetype: 'image/png',
    };

    jest.spyOn(service, 'uploadImage').mockResolvedValue({
      url: 'https://res.cloudinary.com/demo/image/avatar.png',
      public_id: 'avatar_123',
    });

    const response = await controller.uploadImage(mockFile);

    expect(response).toEqual({
      success: true,
      url: 'https://res.cloudinary.com/demo/image/avatar.png',
    });
  });
});

