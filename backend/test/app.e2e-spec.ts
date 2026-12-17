import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';

describe('Bus Navigator API (e2e)', () => {
  let mongo: MongoMemoryServer;
  let app: INestApplication<App>;
  const ids: Record<string, string> = {};

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongo.getUri('bus_navigator_test');
    process.env.SIMULATION_ENABLED = 'false';

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
    await mongo?.stop();
  });

  it('bekatlar yaratiladi', async () => {
    const stops = [
      { name: 'A bekat', code: 'a-1', lat: 41.0, lng: 69.0 },
      { name: 'B bekat', code: 'B-2', lat: 41.01, lng: 69.0 },
      { name: 'C bekat', code: 'C-3', lat: 41.02, lng: 69.0 },
    ];
    for (const s of stops) {
      const res = await request(app.getHttpServer()).post('/api/stops').send(s).expect(201);
      ids[s.name] = res.body.id;
    }
    const list = await request(app.getHttpServer()).get('/api/stops?search=b bek').expect(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0].code).toBe('B-2');
  });

  it('noto\'g\'ri ma\'lumot va takror kod rad etiladi', async () => {
    await request(app.getHttpServer())
      .post('/api/stops')
      .send({ name: 'X', code: 'A-1', lat: 41, lng: 69 })
      .expect(409);
    await request(app.getHttpServer())
      .post('/api/stops')
      .send({ name: 'X', code: 'X-1', lat: 400, lng: 69 })
      .expect(400);
    await request(app.getHttpServer()).get('/api/stops/not-an-id').expect(400);
  });

  it('yo\'nalish va avtobus yaratiladi', async () => {
    const route = await request(app.getHttpServer())
      .post('/api/routes')
      .send({
        code: '7',
        name: 'Test yo\'nalish',
        avgSpeedKmh: 20,
        dwellSeconds: 20,
        stopIds: [ids['A bekat'], ids['B bekat'], ids['C bekat']],
      })
      .expect(201);
    ids.route = route.body.id;
    expect(route.body.stopCount).toBe(3);
    expect(route.body.lengthM).toBeGreaterThan(4000);

    const bus = await request(app.getHttpServer())
      .post('/api/buses')
      .send({ plateNumber: '01 t 777 tt', routeId: ids.route })
      .expect(201);
    ids.bus = bus.body.id;
    expect(bus.body.plateNumber).toBe('01 T 777 TT');
  });

  it('GPS joylashuv yo\'nalishga yopishtiriladi', async () => {
    // A va B o'rtasi (marshrutdan ~80 m chetda)
    const res = await request(app.getHttpServer())
      .patch(`/api/buses/${ids.bus}/location`)
      .send({ lat: 41.005, lng: 69.001, speedKmh: 20 })
      .expect(200);
    expect(res.body.source).toBe('gps');
    expect(res.body.offRouteMeters).toBeLessThan(150);
    expect(res.body.routeDistanceM).toBeGreaterThan(500);
    expect(res.body.routeDistanceM).toBeLessThan(600);
  });

  it('bekatga kelish vaqti (ETA) hisoblanadi', async () => {
    const res = await request(app.getHttpServer())
      .get(`/api/navigation/stops/${ids['C bekat']}/arrivals`)
      .expect(200);
    expect(res.body.arrivals).toHaveLength(1);
    const a = res.body.arrivals[0];
    expect(a.plateNumber).toBe('01 T 777 TT');
    expect(a.stopsBefore).toBe(1); // oraliqda B bekat
    // ~1.67 km / 20 km/soat ≈ 300 s + 20 s to'xtash
    expect(a.etaSeconds).toBeGreaterThan(250);
    expect(a.etaSeconds).toBeLessThan(400);
  });

  it('avtobus ETA si, yo\'nalish jadvali va reja ishlaydi', async () => {
    const eta = await request(app.getHttpServer())
      .get(`/api/navigation/buses/${ids.bus}/eta`)
      .expect(200);
    expect(eta.body.etas.map((e: { stop: { name: string } }) => e.stop.name)).toEqual([
      'B bekat',
      'C bekat',
      'A bekat',
    ]);

    const timeline = await request(app.getHttpServer())
      .get(`/api/navigation/routes/${ids.route}/timeline`)
      .expect(200);
    expect(timeline.body.stops).toHaveLength(3);
    expect(timeline.body.stops.every((s: { nextArrival: unknown }) => s.nextArrival !== null)).toBe(true);

    const plan = await request(app.getHttpServer())
      .get(`/api/navigation/planner?fromStopId=${ids['B bekat']}&toStopId=${ids['C bekat']}`)
      .expect(200);
    expect(plan.body.options).toHaveLength(1);
    expect(plan.body.options[0].stopsBetween).toBe(0);
    expect(plan.body.options[0].totalSeconds).toBeGreaterThan(plan.body.options[0].rideSeconds);
  });

  it('yo\'nalishdagi bekatni o\'chirib bo\'lmaydi, yo\'nalish avtobuslari bilan o\'chadi', async () => {
    await request(app.getHttpServer()).delete(`/api/stops/${ids['A bekat']}`).expect(409);
    await request(app.getHttpServer()).delete(`/api/routes/${ids.route}`).expect(204);
    await request(app.getHttpServer()).get(`/api/buses/${ids.bus}`).expect(404);
    await request(app.getHttpServer()).delete(`/api/stops/${ids['A bekat']}`).expect(204);
  });

  it('Swagger hujjati mavjud', async () => {
    const res = await request(app.getHttpServer()).get('/api/docs-json').expect(200);
    expect(Object.keys(res.body.paths)).toContain('/api/navigation/stops/{stopId}/arrivals');
  });
});
