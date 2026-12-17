import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { buildPolylineMetrics, pointAtDistance } from '../common/geo';
import { Bus } from '../buses/bus.schema';
import { Route } from '../routes/route.schema';
import { Stop } from '../stops/stop.schema';
import { makePlate, SEED_ROUTES, SEED_STOPS } from './seed.data';

/** Bazani tozalab, demo ma'lumotlarni qayta yuklaydi. */
@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectModel(Stop.name) private readonly stopModel: Model<Stop>,
    @InjectModel(Route.name) private readonly routeModel: Model<Route>,
    @InjectModel(Bus.name) private readonly busModel: Model<Bus>,
  ) {}

  async run(): Promise<void> {
    this.logger.log(`Baza: ${this.stopModel.db.name}`);

    await Promise.all([
      this.stopModel.deleteMany({}),
      this.routeModel.deleteMany({}),
      this.busModel.deleteMany({}),
    ]);

    const stops = await this.stopModel.insertMany(SEED_STOPS);
    const stopByCode = new Map(stops.map((s) => [s.code, s]));

    const buses: Partial<Bus>[] = [];
    let plateIndex = 0;

    for (const r of SEED_ROUTES) {
      const routeStops = r.stopCodes.map((code) => {
        const stop = stopByCode.get(code);
        if (!stop) throw new Error(`Seed xatosi: bekat topilmadi ${code}`);
        return stop;
      });

      const route = await this.routeModel.create({
        code: r.code,
        name: r.name,
        avgSpeedKmh: r.avgSpeedKmh,
        dwellSeconds: r.dwellSeconds,
        stops: routeStops.map((s) => s._id),
      });

      // Yo'nalish aylana: oxirgi bekatdan birinchisiga qaytadi
      const polyline = [...routeStops, routeStops[0]].map((s) => ({ lat: s.lat, lng: s.lng }));
      const { cumulative, lengthM } = buildPolylineMetrics(polyline);

      // Avtobuslar teng oraliqda, lekin biroz tasodifiy siljish bilan
      const spacing = lengthM / r.buses;
      for (let i = 0; i < r.buses; i++) {
        const routeDistanceM = (i * spacing + Math.random() * spacing * 0.4) % lengthM;
        const p = pointAtDistance(polyline, cumulative, routeDistanceM);
        buses.push({
          plateNumber: makePlate(plateIndex++),
          route: route._id,
          routeDistanceM,
          speedKmh: Math.round(r.avgSpeedKmh * (0.85 + Math.random() * 0.3) * 10) / 10,
          lat: p.lat,
          lng: p.lng,
          lastSeenAt: new Date(),
          source: 'simulation',
          isActive: true,
        });
      }
    }

    await this.busModel.insertMany(buses);

    this.logger.log(
      `Seed tugadi: ${stops.length} ta bekat, ${SEED_ROUTES.length} ta yo'nalish, ${buses.length} ta avtobus`,
    );
  }
}
