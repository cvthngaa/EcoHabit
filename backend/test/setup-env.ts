// Defaults for e2e runs so the suite works with only PostgreSQL + Redis
// available locally or as CI services. Real environment variables (as set
// in CI) always win; no real secrets are required.
process.env.DB_HOST ??= 'localhost';
process.env.DB_PORT ??= '5432';
process.env.DB_USERNAME ??= 'postgres';
process.env.DB_PASSWORD ??= 'change-me';
process.env.DB_NAME ??= 'ecohabit';
process.env.REDIS_URL ??= 'redis://localhost:6379';
process.env.JWT_SECRET ??= 'e2e-test-only-secret';
