import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { isDuplicateKeyError } from '../common/mongo-errors';
import { GeometryService } from '../geometry/geometry.service';
import { Route } from '../routes/route.schema';
import { snapToPolyline } from '../common/geo';
import { CreateBusDto, UpdateBusLocationDto } from './dto/bus.dto';
import { Bus } from './bus.schema';

type BusRecord = Bus & { _id: Types.ObjectId };

export interface BusView {
  id: string;
  plateNumber: string;
  routeId: string;
  routeCode: string;
  routeDistanceM: number;
  speedKmh: number;
  lat: number | null;
  lng: number | null;
  lastSeenAt: Date;
  source: 'simulation' | 'gps';
  isActive: boolean;
}

@Injectable()
export class BusesService {
  constructor(
    @InjectModel(Bus.name) private readonly busModel: Model<Bus>,
    @InjectModel(Route.name) private readonly routeModel: Model<Route>,
    private readonly geometry: GeometryService,
  ) {}

  private async toViews(docs: BusRecord[]): Promise<BusView[]> {
    const routeIds = [...new Set(docs.map((d) => d.route.toString()))];
    const routes = await this.routeModel
      .find({ _id: { $in: routeIds.map((id) => new Types.ObjectId(id)) } })
      .lean();
    const codeById = new Map(routes.map((r) => [r._id.toString(), r.code]));
    return docs.map((d) => ({
      id: d._id.toString(),
      plateNumber: d.plateNumber,
      routeId: d.route.toString(),
      routeCode: codeById.get(d.route.toString()) ?? '',
      routeDistanceM: Math.round(d.routeDistanceM),
      speedKmh: d.speedKmh,
      lat: d.lat ?? null,
      lng: d.lng ?? null,
      lastSeenAt: d.lastSeenAt,
      source: d.source,
      isActive: d.isActive,
    }));
  }

  async findAll(routeId?: string): Promise<BusView[]> {
    const filter = routeId ? { route: routeId } : {};
    const docs = await this.busModel.find(filter).sort({ plateNumber: 1 }).lean();
    return this.toViews(docs);
  }

  async findOne(id: string): Promise<BusView> {
    const doc = await this.busModel.findById(id).lean();
    if (!doc) throw new NotFoundException(`Avtobus topilmadi: ${id}`);
    const [view] = await this.toViews([doc]);
    return view;
  }

  async create(dto: CreateBusDto): Promise<BusView> {
    const route = await this.routeModel.exists({ _id: dto.routeId });
    if (!route) throw new BadRequestException('Yo\'nalish topilmadi');
    try {
      const doc = await this.busModel.create({
        plateNumber: dto.plateNumber,
        route: new Types.ObjectId(dto.routeId),
        routeDistanceM: 0,
        speedKmh: 0,
        lastSeenAt: new Date(),
      });
      return this.findOne(doc._id.toString());
    } catch (err) {
      if (isDuplicateKeyError(err)) {
        throw new ConflictException(`Bu davlat raqamli avtobus allaqachon bor: ${dto.plateNumber}`);
      }
      throw err;
    }
  }

  /**
   * GPS koordinatasini yo'nalish chizig'iga yopishtiradi va avtobusning
   * yo'nalish bo'yicha joriy masofasini yangilaydi.
   */
  async updateLocation(id: string, dto: UpdateBusLocationDto): Promise<BusView & { offRouteMeters: number }> {
    const bus = await this.busModel.findById(id).lean();
    if (!bus) throw new NotFoundException(`Avtobus topilmadi: ${id}`);

    const geom = await this.geometry.getGeometry(bus.route.toString());
    const snap = snapToPolyline(
      geom.polyline,
      geom.cumulative,
      { lat: dto.lat, lng: dto.lng },
      bus.routeDistanceM,
    );

    await this.busModel.updateOne(
      { _id: id },
      {
        $set: {
          routeDistanceM: snap.distanceAlongM,
          lat: dto.lat,
          lng: dto.lng,
          speedKmh: dto.speedKmh ?? bus.speedKmh,
          lastSeenAt: new Date(),
          source: 'gps',
        },
      },
    );

    return { ...(await this.findOne(id)), offRouteMeters: Math.round(snap.offsetM) };
  }

  async remove(id: string): Promise<void> {
    const res = await this.busModel.deleteOne({ _id: id });
    if (res.deletedCount === 0) throw new NotFoundException(`Avtobus topilmadi: ${id}`);
  }
}
