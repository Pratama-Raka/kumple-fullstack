import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { GamesService } from './../src/games/games.service.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;
  const gamesService = {
    findAll: vi.fn().mockResolvedValue([{ id: '13', name: 'Catan' }]),
    findOne: vi.fn().mockResolvedValue({ id: '13', name: 'Catan' }),
  };
  const validEvent = {
    title: 'Boardgame Night',
    description: 'A relaxed evening of board games.',
    venue: 'kopi-session',
    date: '2026-12-01',
    time: '18:30',
    capacity: 6,
    games: ['Catan'],
  };

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(GamesService)
      .useValue(gamesService)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('serves game search and detail through the backend API', async () => {
    await request(app.getHttpServer())
      .get('/games?search=Catan')
      .expect(200)
      .expect([{ id: '13', name: 'Catan' }]);

    await request(app.getHttpServer())
      .get('/games/13')
      .expect(200)
      .expect({ id: '13', name: 'Catan' });
  });

  it('allows guests to list events but requires authentication to read details', async () => {
    await request(app.getHttpServer()).get('/events').expect(200);
    await request(app.getHttpServer()).get('/events/sample-event').expect(401);
  });

  it('supports the complete Events CRUD flow', async () => {
    const created = await request(app.getHttpServer())
      .post('/events')
      .send(validEvent)
      .expect(201);
    const eventId: string = created.body.id;

    expect(created.body.title).toBe(validEvent.title);
    expect(created.body.filled).toBe(1);

    await request(app.getHttpServer())
      .get(`/events/${eventId}`)
      .expect(200)
      .expect(({ body }) => expect(body.id).toBe(eventId));

    await request(app.getHttpServer())
      .patch(`/events/${eventId}`)
      .send({ title: 'Updated Boardgame Night' })
      .expect(200)
      .expect(({ body }) =>
        expect(body.title).toBe('Updated Boardgame Night'),
      );

    await request(app.getHttpServer()).delete(`/events/${eventId}`).expect(200);
    await request(app.getHttpServer()).get(`/events/${eventId}`).expect(404);
  });

  it('rejects invalid event data and joining a full event', async () => {
    await request(app.getHttpServer())
      .post('/events')
      .send({ ...validEvent, capacity: 1, extra: true })
      .expect(400);

    await request(app.getHttpServer())
      .post('/events/codenames-marathon/join')
      .expect(409);
  });

  afterEach(async () => {
    await app.close();
  });
});
