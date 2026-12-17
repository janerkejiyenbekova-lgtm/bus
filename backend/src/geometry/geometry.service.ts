import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Route, RouteDocument } from '../routes/route.schema';
import { Stop, StopDocument } from '../stops/stop.schema';
import { buildRouteGeometry, RouteGeometry } from './route-geometry';

/** Yo'nalish geometriyasini bazadan yuklab, hisoblab beradi. */
@Injectable()
export class GeometryService {
  constructor(
    @InjectModel(Route.name) private readonly routeModel: Model<Route>,
    @InjectModel(Stop.name) private readonly stopModel: Model<Stop>,
  ) {}

  async getGeometry(routeId: string): Promise<RouteGeometry> {
    const map = await this.getGeometries([routeId]);
    const geometry = map.get(routeId);
    if (!geometry) {
      throw new NotFoundException(`Yo'nalish topilmadi: ${routeId}`);
    }
    return geometry;
  }

  /** Bir nechta yo'nalishni bitta so'rovda yuklaydi (routeId -> geometriya). */
  async getGeometries(routeIds: string[]): Promise<Map<string, RouteGeometry>> {
    const result = new Map<string, RouteGeometry>();
    if (routeIds.length === 0) return result;

    const routes = await this.routeModel
      .find({ _id: { $in: routeIds.map((id) => new Types.ObjectId(id)) } })
      .lean<RouteDocument[]>();

    const stopIds = [
      ...new Set(routes.flatMap((r) => r.stops.map((s) => s.toString()))),
    ];
    const stops = await this.stopModel
      .find({ _id: { $in: stopIds.map((id) => new Types.ObjectId(id)) } })
      .lean<StopDocument[]>();
    const stopById = new Map(stops.map((s) => [s._id.toString(), s]));

    for (const route of routes) {
      const routeStops = route.stops.map((sid) => {
        const s = stopById.get(sid.toString());
        if (!s) {
          throw new NotFoundException(
            `Yo'nalish ${route.code} da topilmagan bekat: ${sid.toString()}`,
          );
        }
        return {
          id: s._id.toString(),
          name: s.name,
          code: s.code,
          lat: s.lat,
          lng: s.lng,
        };
      });

      result.set(
        route._id.toString(),
        buildRouteGeometry(
          {
            id: route._id.toString(),
            code: route.code,
            name: route.name,
            avgSpeedKmh: route.avgSpeedKmh,
            dwellSeconds: route.dwellSeconds,
          },
          routeStops,
        ),
      );
    }

    return result;
  }
}
