import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { HealthController } from '../src/modules/health/health.controller';

describe('Smoke E2E (no external DB required)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/health returns 200', () => {
    return request(app.getHttpServer()).get('/api/health').expect(200);
  });

  it('GET /api/users is not exposed (returns 404)', () => {
    return request(app.getHttpServer()).get('/api/users').expect(404);
  });
});
