import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Bus } from '../buses/bus.schema';
import { GeometryService } from '../geometry/geometry.service';
import { RouteGeometry } from '../geometry/route-geometry';
import { Stop } from '../stops/stop.schema';
import { Route } from '../routes/route.schema';
import { estimateEta, EtaEstimate, rideEstimate } from './eta';

export interface Arrival {
  busId: string;
  plateNumber: string;
  routeId: string;
  routeCode: string;
  routeName: string;
  etaSeconds: number;
  etaMinutes: number;
  arrivalAt: string;
  stopsBefore: number;
  distanceMeters: number;
  speedKmh: number;
  lastSeenAt: Date;
}

interface LiveBus {
  id: string;
  plateNumber: string;
  routeId: string;
  routeDistanceM: number;
  speedKmh: number;
  lastSeenAt: Date;
}

@Injectable()
export class NavigationService {
  constructor(
    @InjectModel(Bus.name) private readonly busModel: Model<Bus>,
    @InjectModel(Route.name) private readonly routeModel: Model<Route>,
    @InjectModel(Stop.name) private readonly stopModel: Model<Stop>,
    private readonly geometry: GeometryService,
    private readonly config: ConfigService,
  ) {}

  private staleCutoff(): Date {
    const minutes = Number(this.config.get('BUS_STALE_AFTER_MINUTES', 15));
    return new Date(Date.now() - minutes * 60_000);
  }

  /** Faol va GPS signali yangi bo'lgan avtobuslar, yo'nalish bo'yicha guruhlangan */
  private async liveBusesByRoute(routeIds: string[]): Promise<Map<string, LiveBus[]>> {
    const docs = await this.busModel
      .find({
        route: { $in: routeIds.map((id) => new Types.ObjectId(id)) },
        isActive: true,
        lastSeenAt: { $gte: this.staleCutoff() },
      })
      .lean();

    const byRoute = new Map<string, LiveBus[]>();
    for (const d of docs) {
      const routeId = d.route.toString();
      const list = byRoute.get(routeId) ?? [];
      list.push({
        id: d._id.toString(),
        plateNumber: d.plateNumber,
        routeId,
        routeDistanceM: d.routeDistanceM,
        speedKmh: d.speedKmh,
        lastSeenAt: d.lastSeenAt,
      });
      byRoute.set(routeId, list);
    }
    return byRoute;
  }

  private toArrival(bus: LiveBus, geom: RouteGeometry, est: EtaEstimate, now: number): Arrival {
    return {
      busId: bus.id,
      plateNumber: bus.plateNumber,
      routeId: geom.id,
      routeCode: geom.code,
      routeName: geom.name,
      etaSeconds: est.seconds,
      etaMinutes: Math.round((est.seconds / 60) * 10) / 10,
      arrivalAt: new Date(now + est.seconds * 1000).toISOString(),
      stopsBefore: est.stopsBefore,
      distanceMeters: est.distanceM,
      speedKmh: Math.round(bus.speedKmh),
      lastSeenAt: bus.lastSeenAt,
    };
  }

  /** Berilgan bekatga keladigan avtobuslar, yetib kelish vaqti bo'yicha */
  async arrivalsAtStop(stopId: string, limit = 10) {
    const stop = await this.stopModel.findById(stopId).lean();
    if (!stop) throw new NotFoundException(`Bekat topilmadi: ${stopId}`);

    const routes = await this.routeModel.find({ stops: stopId }, { _id: 1 }).lean();
    const routeIds = routes.map((r) => r._id.toString());
    const geoms = await this.geometry.getGeometries(routeIds);
    const buses = await this.liveBusesByRoute(routeIds);
    const now = Date.now();

    const arrivals: Arrival[] = [];
    for (const [routeId, list] of buses) {
      const geom = geoms.get(routeId);
      if (!geom) continue;
      const targetIndex = geom.stops.findIndex((s) => s.id === stopId);
      if (targetIndex === -1) continue;
      for (const bus of list) {
        const est = estimateEta(geom, bus.routeDistanceM, bus.speedKmh, targetIndex);
        arrivals.push(this.toArrival(bus, geom, est, now));
      }
    }

    arrivals.sort((a, b) => a.etaSeconds - b.etaSeconds);

    return {
      stop: { id: stop._id.toString(), name: stop.name, code: stop.code, lat: stop.lat, lng: stop.lng },
      generatedAt: new Date(now).toISOString(),
      arrivals: arrivals.slice(0, limit),
    };
  }

  /** Bitta avtobus qaysi bekatlarga qachon yetib borishi */
  async busEtas(busId: string) {
    const bus = await this.busModel.findById(busId).lean();
    if (!bus) throw new NotFoundException(`Avtobus topilmadi: ${busId}`);

    const routeId = bus.route.toString();
    const geom = await this.geometry.getGeometry(routeId);
    const now = Date.now();

    const etas = geom.stops.map((stop, index) => {
      const est = estimateEta(geom, bus.routeDistanceM, bus.speedKmh, index);
      return {
        stop: { id: stop.id, name: stop.name, code: stop.code },
        order: index,
        etaSeconds: est.seconds,
        etaMinutes: Math.round((est.seconds / 60) * 10) / 10,
        arrivalAt: new Date(now + est.seconds * 1000).toISOString(),
        stopsBefore: est.stopsBefore,
        distanceMeters: est.distanceM,
      };
    });
    etas.sort((a, b) => a.etaSeconds - b.etaSeconds);

    return {
      bus: {
        id: bus._id.toString(),
        plateNumber: bus.plateNumber,
        routeId,
        routeCode: geom.code,
        speedKmh: Math.round(bus.speedKmh),
      },
      generatedAt: new Date(now).toISOString(),
      etas,
    };
  }

  /** Yo'nalish bo'yicha: har bir bekatga eng yaqin kelayotgan avtobus */
  async routeTimeline(routeId: string) {
    const geom = await this.geometry.getGeometry(routeId);
    const buses = (await this.liveBusesByRoute([routeId])).get(routeId) ?? [];
    const now = Date.now();

    return {
      route: { id: geom.id, code: geom.code, name: geom.name },
      generatedAt: new Date(now).toISOString(),
      stops: geom.stops.map((stop, index) => {
        let best: Arrival | null = null;
        for (const bus of buses) {
          const est = estimateEta(geom, bus.routeDistanceM, bus.speedKmh, index);
          const candidate = this.toArrival(bus, geom, est, now);
          if (!best || candidate.etaSeconds < best.etaSeconds) best = candidate;
        }
        return {
          order: index,
          stop: { id: stop.id, name: stop.name, code: stop.code, lat: stop.lat, lng: stop.lng },
          nextArrival: best
            ? {
                busId: best.busId,
                plateNumber: best.plateNumber,
                etaSeconds: best.etaSeconds,
                etaMinutes: best.etaMinutes,
                arrivalAt: best.arrivalAt,
                stopsBefore: best.stopsBefore,
              }
            : null,
        };
      }),
    };
  }

  /** A bekatdan B bekatga: qaysi yo'nalishda, qancha kutish va yo'l vaqti */
  async plan(fromStopId: string, toStopId: string) {
    if (fromStopId === toStopId) {
      throw new BadRequestException('Boshlang\'ich va manzil bekat bir xil bo\'lishi mumkin emas');
    }
    const [fromStop, toStop] = await Promise.all([
      this.stopModel.findById(fromStopId).lean(),
      this.stopModel.findById(toStopId).lean(),
    ]);
    if (!fromStop) throw new NotFoundException(`Bekat topilmadi: ${fromStopId}`);
    if (!toStop) throw new NotFoundException(`Bekat topilmadi: ${toStopId}`);

    const routes = await this.routeModel
      .find({ stops: { $all: [fromStopId, toStopId] } }, { _id: 1 })
      .lean();
    const routeIds = routes.map((r) => r._id.toString());
    const geoms = await this.geometry.getGeometries(routeIds);
    const buses = await this.liveBusesByRoute(routeIds);
    const now = Date.now();

    const options = routeIds
      .map((routeId) => {
        const geom = geoms.get(routeId);
        if (!geom) return null;
        const fromIndex = geom.stops.findIndex((s) => s.id === fromStopId);
        const toIndex = geom.stops.findIndex((s) => s.id === toStopId);
        if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) return null;

        const ride = rideEstimate(geom, fromIndex, toIndex);

        let nextBus: Arrival | null = null;
        for (const bus of buses.get(routeId) ?? []) {
          const est = estimateEta(geom, bus.routeDistanceM, bus.speedKmh, fromIndex);
          const candidate = this.toArrival(bus, geom, est, now);
          if (!nextBus || candidate.etaSeconds < nextBus.etaSeconds) nextBus = candidate;
        }

        const waitSeconds = nextBus?.etaSeconds ?? null;
        return {
          route: { id: geom.id, code: geom.code, name: geom.name },
          distanceMeters: ride.distanceM,
          rideSeconds: ride.seconds,
          stopsBetween: ride.stopsBetween,
          waitSeconds,
          totalSeconds: waitSeconds === null ? null : waitSeconds + ride.seconds,
          nextBus: nextBus
            ? { busId: nextBus.busId, plateNumber: nextBus.plateNumber, arrivalAt: nextBus.arrivalAt }
            : null,
        };
      })
      .filter((o): o is NonNullable<typeof o> => o !== null)
      .sort((a, b) => {
        if (a.totalSeconds === null) return 1;
        if (b.totalSeconds === null) return -1;
        return a.totalSeconds - b.totalSeconds;
      });

    return {
      from: { id: fromStop._id.toString(), name: fromStop.name, code: fromStop.code },
      to: { id: toStop._id.toString(), name: toStop.name, code: toStop.code },
      generatedAt: new Date(now).toISOString(),
      options,
    };
  }
}
