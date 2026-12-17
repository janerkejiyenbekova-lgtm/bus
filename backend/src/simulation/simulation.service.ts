import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { pointAtDistance } from '../common/geo';
import { Bus } from '../buses/bus.schema';
import { GeometryService } from '../geometry/geometry.service';

/** Bir tickda eng ko'p hisobga olinadigan vaqt (soniya) — uyg'onish/pauza uchun himoya */
const MAX_TICK_SECONDS = 10;

/**
 * Demo rejim: GPS qurilmasi bo'lmagan avtobuslarni yo'nalish bo'ylab
 * haqiqatdek harakatlantiradi. source = "gps" bo'lgan avtobuslarga tegmaydi.
 */
@Injectable()
export class SimulationService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(SimulationService.name);
  private timer: NodeJS.Timeout | null = null;
  private busy = false;
  private lastTickAt = Date.now();
  private ticks = 0;

  constructor(
    @InjectModel(Bus.name) private readonly busModel: Model<Bus>,
    private readonly geometry: GeometryService,
    private readonly config: ConfigService,
  ) {}

  onModuleInit(): void {
    if (String(this.config.get('SIMULATION_ENABLED', 'true')) === 'true') {
      this.start();
    }
  }

  onModuleDestroy(): void {
    this.stop();
  }

  get tickMs(): number {
    return Number(this.config.get('SIMULATION_TICK_MS', 2000));
  }

  get status() {
    return { running: this.timer !== null, tickMs: this.tickMs, ticks: this.ticks };
  }

  start(): boolean {
    if (this.timer) return false;
    this.lastTickAt = Date.now();
    this.timer = setInterval(() => void this.tick(), this.tickMs);
    this.logger.log(`Simulyator ishga tushdi (har ${this.tickMs} ms)`);
    return true;
  }

  stop(): boolean {
    if (!this.timer) return false;
    clearInterval(this.timer);
    this.timer = null;
    this.logger.log('Simulyator to\'xtatildi');
    return true;
  }

  /** Bir qadam: barcha simulyatsiya avtobuslarini oldinga siljitish */
  async tick(): Promise<number> {
    if (this.busy) return 0;
    this.busy = true;
    try {
      const now = Date.now();
      const dtS = Math.min(MAX_TICK_SECONDS, Math.max(0, (now - this.lastTickAt) / 1000));
      this.lastTickAt = now;

      const buses = await this.busModel
        .find({ isActive: true, source: 'simulation' })
        .lean();
      if (buses.length === 0) return 0;

      const geoms = await this.geometry.getGeometries([
        ...new Set(buses.map((b) => b.route.toString())),
      ]);

      const ops = [];
      for (const bus of buses) {
        const g = geoms.get(bus.route.toString());
        if (!g || g.lengthM === 0) continue;

        // Tezlik silliq o'zgaradi (random walk), o'rtacha tezlikning ±25% oralig'ida
        const prev = bus.speedKmh > 0 ? bus.speedKmh : g.avgSpeedKmh;
        const speedKmh = Math.min(
          g.avgSpeedKmh * 1.25,
          Math.max(g.avgSpeedKmh * 0.75, prev + (Math.random() - 0.5) * 1.5),
        );
        const advanced = bus.routeDistanceM + (speedKmh * 1000) / 3600 * dtS;
        const routeDistanceM = ((advanced % g.lengthM) + g.lengthM) % g.lengthM;
        const p = pointAtDistance(g.polyline, g.cumulative, routeDistanceM);

        ops.push({
          updateOne: {
            filter: { _id: bus._id },
            update: {
              $set: {
                routeDistanceM,
                speedKmh: Math.round(speedKmh * 10) / 10,
                lat: p.lat,
                lng: p.lng,
                lastSeenAt: new Date(now),
              },
            },
          },
        });
      }

      if (ops.length > 0) await this.busModel.bulkWrite(ops);
      this.ticks++;
      return ops.length;
    } catch (err) {
      this.logger.error('Simulyator qadamida xato', err as Error);
      return 0;
    } finally {
      this.busy = false;
    }
  }
}
