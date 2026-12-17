import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { tmpdir } from 'os';
import { join } from 'path';
import { AppModule } from './../src/app.module';

describe('API key guard (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    process.env.API_KEY = 'e2e-key';
    process.env.DATABASE_URL = `file:${join(tmpdir(), 'money-manager-e2e.db')}`;

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects requests without an API key', () => {
    return request(app.getHttpServer()).get('/transactions').expect(401);
  });

  it('rejects requests with a wrong API key', () => {
    return request(app.getHttpServer())
      .get('/transactions')
      .set('x-api-key', 'wrong')
      .expect(401);
  });
});
