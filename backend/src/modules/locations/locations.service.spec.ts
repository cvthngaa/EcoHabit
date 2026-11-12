import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { LocationsService } from './locations.service';
import { Location } from './entities/location.entity';
import { DropoffTransaction } from './entities/dropoff-transaction.entity';
import { LocationCapability } from './entities/location-capability.entity';
import { CollectionLocationProfile } from './entities/collection-location-profile.entity';
import { AcceptedWasteType } from './entities/accepted-waste-type.entity';
import { PartnersService } from '../partner/partners.service';
import { WasteType } from '../ai/enums/waste-type.enum';

describe('LocationsService', () => {
  let service: LocationsService;
  let locationRepo: any;

  beforeEach(async () => {
    locationRepo = {
      createQueryBuilder: jest.fn(),
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LocationsService,
        { provide: getRepositoryToken(Location), useValue: locationRepo },
        { provide: getRepositoryToken(DropoffTransaction), useValue: {} },
        { provide: getRepositoryToken(LocationCapability), useValue: {} },
        { provide: getRepositoryToken(CollectionLocationProfile), useValue: {} },
        { provide: getRepositoryToken(AcceptedWasteType), useValue: {} },
        { provide: PartnersService, useValue: {} },
      ],
    }).compile();

    service = module.get<LocationsService>(LocationsService);
  });

  describe('Tìm kiếm trạm thu gom', () => {
    it('getAllCollectionPoints: lấy danh sách các trạm thu gom đã được duyệt (APPROVED)', async () => {
      const qb: any = {
        where: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([
          { id: 'loc-1', name: 'Trạm Eco Quận 1', latitude: 10.7769, longitude: 106.7009 },
        ]),
      };
      locationRepo.createQueryBuilder.mockReturnValue(qb);

      const points = await service.getAllCollectionPoints();
      expect(points.length).toBe(1);
      expect(points[0].name).toBe('Trạm Eco Quận 1');
    });

    it('getNearestCollectionPointByWasteType: tìm trạm thu gom gần nhất theo loại rác', async () => {
      const qb: any = {
        where: jest.fn().mockReturnThis(),
        innerJoin: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        setParameters: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        getRawAndEntities: jest.fn().mockResolvedValue({
          entities: [{ id: 'loc-near', name: 'Trạm Tái Chế Nhựa', address: '123 Le Loi' }],
          raw: [{ distance: 1.5 }],
        }),
      };
      locationRepo.createQueryBuilder.mockReturnValue(qb);

      const nearest = await service.getNearestCollectionPointByWasteType(
        WasteType.PLASTIC,
        10.7769,
        106.7009,
        10,
      );

      expect(nearest).toBeDefined();
      expect(nearest?.name).toBe('Trạm Tái Chế Nhựa');
      expect(nearest?.distance).toBe(1.5);
    });

    it('getNearestCollectionPointByWasteType: trả về null nếu toạ độ không hợp lệ', async () => {
      const res = await service.getNearestCollectionPointByWasteType(
        WasteType.PLASTIC,
        NaN,
        NaN,
      );
      expect(res).toBeNull();
    });
  });
});

