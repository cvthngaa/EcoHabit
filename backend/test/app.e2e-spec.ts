import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';

/**
 * End-to-end smoke tests against the real AppModule.
 *
 * Requires PostgreSQL + Redis reachable through the usual DB_* / REDIS_URL
 * environment variables, with migrations applied and the demo seed loaded:
 *
 *   npm run migration:run && npm run seed && npm run test:e2e
 *
 * CI provides both services and runs migration + seed before this suite.
 * No real secrets are needed: JWT_SECRET falls back to a test-only value.
 */
describe('EcoHabit API (e2e smoke)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.DB_HOST ??= 'localhost';
    process.env.DB_PORT ??= '5432';
    process.env.DB_USERNAME ??= 'postgres';
    process.env.DB_PASSWORD ??= 'change-me';
    process.env.DB_NAME ??= 'ecohabit';
    process.env.REDIS_URL ??= 'redis://localhost:6379';
    process.env.JWT_SECRET ??= 'e2e-test-only-secret';

    // Import after env defaults are in place: AppModule reads config at
    // module-initialisation time.
    const { AppModule } = await import('../src/app.module');

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
  }, 60_000);

  afterAll(async () => {
    await app?.close();
  });

  it('GET /api/health returns 200', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/health')
      .expect(200);
    expect(res.body.success).toBe(true);
  });

  it('GET /api/points/balance without a token returns 401', async () => {
    await request(app.getHttpServer()).get('/api/points/balance').expect(401);
  });

  it('demo user can log in and read the seeded points balance', async () => {
    const login = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: process.env.SEED_DEMO_EMAIL ?? 'demo@ecohabit.local',
        password: process.env.SEED_DEMO_PASSWORD ?? 'Demo1234!',
      })
      .expect(201);
    expect(login.body.access_token).toBeTruthy();

    const balance = await request(app.getHttpServer())
      .get('/api/points/balance')
      .set('Authorization', `Bearer ${login.body.access_token}`)
      .expect(200);
    expect(balance.body.balance).toBe(100);
  });
});
