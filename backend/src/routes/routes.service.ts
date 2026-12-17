import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { isDuplicateKeyError } from '../common/mongo-errors';
import { Bus } from '../buses/bus.schema';
import { GeometryService } from '../geometry/geometry.service';
import { stopDistances } from '../geometry/route-geometry';
import { Stop } from '../stops/stop.schema';
import { CreateRouteDto, UpdateRouteDto } from './dto/route.dto';
import { Route } from './route.schema';

export interface RouteListItem {
  id: string;
  code: string;
  name: string;
  avgSpeedKmh: number;
  dwellSeconds: number;
  stopCount: number;
  lengthM: number;
}

export interface RouteDetail extends RouteListItem {
  stops: { order: number; id: string; name: string; code: string; lat: number; lng: number; distanceFromStartM: number }[];
}

@Injectable()
export class RoutesService {
  constructor(
    @InjectModel(Route.name) private readonly routeModel: Model<Route>,
    @InjectModel(Stop.name) private readonly stopModel: Model<Stop>,
    @InjectModel(Bus.name) private readonly busModel: Model<Bus>,
    private readonly geometry: GeometryService,
  ) {}

  async findAll(): Promise<RouteListItem[]> {
    // "8" < "15" bo'lishi uchun raqamli tartib
    const routes = await this.routeModel
      .find()
      .collation({ locale: 'en', numericOrdering: true })
      .sort({ code: 1 })
      .lean();
    const geoms = await this.geometry.getGeometries(routes.map((r) => r._id.toString()));
    return routes.map((r) => {
      const g = geoms.get(r._id.toString());
      return {
        id: r._id.toString(),
        code: r.code,
        name: r.name,
        avgSpeedKmh: r.avgSpeedKmh,
        dwellSeconds: r.dwellSeconds,
        stopCount: r.stops.length,
        lengthM: Math.round(g?.lengthM ?? 0),
      };
    });
  }

  async findOne(id: string): Promise<RouteDetail> {
    const geometry = await this.geometry.getGeometry(id);
    const distances = stopDistances(geometry);
    return {
      id: geometry.id,
      code: geometry.code,
      name: geometry.name,
      avgSpeedKmh: geometry.avgSpeedKmh,
      dwellSeconds: geometry.dwellSeconds,
      stopCount: geometry.stops.length,
      lengthM: Math.round(geometry.lengthM),
      stops: geometry.stops.map((s, i) => ({
        order: i,
        id: s.id,
        name: s.name,
        code: s.code,
        lat: s.lat,
        lng: s.lng,
        distanceFromStartM: Math.round(distances[i]),
      })),
    };
  }

  private async assertStopsExist(stopIds: string[]): Promise<void> {
    if (new Set(stopIds).size !== stopIds.length) {
      throw new BadRequestException('Yo\'nalishda bir xil bekat ikki marta bo\'lishi mumkin emas');
    }
    const count = await this.stopModel.countDocuments({
      _id: { $in: stopIds.map((id) => new Types.ObjectId(id)) },
    });
    if (count !== stopIds.length) {
      throw new BadRequestException('Ba\'zi bekat ID lari topilmadi');
    }
  }

  async create(dto: CreateRouteDto): Promise<RouteListItem> {
    await this.assertStopsExist(dto.stopIds);
    try {
      const doc = await this.routeModel.create({
        code: dto.code,
        name: dto.name,
        avgSpeedKmh: dto.avgSpeedKmh,
        dwellSeconds: dto.dwellSeconds,
        stops: dto.stopIds.map((id) => new Types.ObjectId(id)),
      });
      return (await this.findAll()).find((r) => r.id === doc._id.toString())!;
    } catch (err) {
      if (isDuplicateKeyError(err)) {
        throw new ConflictException(`Bu raqamli yo'nalish allaqachon mavjud: ${dto.code}`);
      }
      throw err;
    }
  }

  async update(id: string, dto: UpdateRouteDto): Promise<RouteListItem> {
    const update: Record<string, unknown> = {};
    if (dto.code !== undefined) update.code = dto.code;
    if (dto.name !== undefined) update.name = dto.name;
    if (dto.avgSpeedKmh !== undefined) update.avgSpeedKmh = dto.avgSpeedKmh;
    if (dto.dwellSeconds !== undefined) update.dwellSeconds = dto.dwellSeconds;
    if (dto.stopIds !== undefined) {
      await this.assertStopsExist(dto.stopIds);
      update.stops = dto.stopIds.map((sid) => new Types.ObjectId(sid));
    }
    try {
      const doc = await this.routeModel.findByIdAndUpdate(id, update, {
        new: true,
        runValidators: true,
      });
      if (!doc) throw new NotFoundException(`Yo'nalish topilmadi: ${id}`);
      return (await this.findAll()).find((r) => r.id === id)!;
    } catch (err) {
      if (isDuplicateKeyError(err)) {
        throw new ConflictException(`Bu raqamli yo'nalish allaqachon mavjud: ${dto.code}`);
      }
      throw err;
    }
  }

  async remove(id: string): Promise<void> {
    const res = await this.routeModel.deleteOne({ _id: id });
    if (res.deletedCount === 0) throw new NotFoundException(`Yo'nalish topilmadi: ${id}`);
    // Yo'nalishga tegishli avtobuslar ham o'chiriladi
    await this.busModel.deleteMany({ route: id });
  }
}
