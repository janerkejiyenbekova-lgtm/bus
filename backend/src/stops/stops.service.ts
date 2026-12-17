import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { haversineMeters } from '../common/geo';
import { isDuplicateKeyError } from '../common/mongo-errors';
import { Route } from '../routes/route.schema';
import { CreateStopDto, UpdateStopDto } from './dto/stop.dto';
import { Stop } from './stop.schema';

export interface StopView {
  id: string;
  name: string;
  code: string;
  lat: number;
  lng: number;
  distanceM?: number;
}

function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

@Injectable()
export class StopsService {
  constructor(
    @InjectModel(Stop.name) private readonly stopModel: Model<Stop>,
    @InjectModel(Route.name) private readonly routeModel: Model<Route>,
  ) {}

  private toView(doc: {
    _id: { toString(): string };
    name: string;
    code: string;
    lat: number;
    lng: number;
  }): StopView {
    return {
      id: doc._id.toString(),
      name: doc.name,
      code: doc.code,
      lat: doc.lat,
      lng: doc.lng,
    };
  }

  async findAll(search?: string): Promise<StopView[]> {
    const filter = search?.trim()
      ? { name: { $regex: escapeRegex(search.trim()), $options: 'i' } }
      : {};
    const docs = await this.stopModel.find(filter).sort({ name: 1 }).lean();
    return docs.map((d) => this.toView(d));
  }

  async findOne(id: string): Promise<StopView> {
    const doc = await this.stopModel.findById(id).lean();
    if (!doc) throw new NotFoundException(`Bekat topilmadi: ${id}`);
    return this.toView(doc);
  }

  async nearby(lat: number, lng: number, radius = 500): Promise<StopView[]> {
    const all = await this.stopModel.find().lean();
    return all
      .map((d) => {
        const view = this.toView(d);
        return { ...view, distanceM: haversineMeters({ lat, lng }, view) };
      })
      .filter((s) => s.distanceM <= radius)
      .sort((a, b) => a.distanceM - b.distanceM)
      .map((s) => ({ ...s, distanceM: Math.round(s.distanceM) }));
  }

  async create(dto: CreateStopDto): Promise<StopView> {
    try {
      const doc = await this.stopModel.create(dto);
      return this.toView(doc);
    } catch (err) {
      if (isDuplicateKeyError(err)) {
        throw new ConflictException(`Bu kodli bekat allaqachon mavjud: ${dto.code}`);
      }
      throw err;
    }
  }

  async update(id: string, dto: UpdateStopDto): Promise<StopView> {
    try {
      const doc = await this.stopModel
        .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
        .lean();
      if (!doc) throw new NotFoundException(`Bekat topilmadi: ${id}`);
      return this.toView(doc);
    } catch (err) {
      if (isDuplicateKeyError(err)) {
        throw new ConflictException(`Bu kodli bekat allaqachon mavjud: ${dto.code}`);
      }
      throw err;
    }
  }

  async remove(id: string): Promise<void> {
    const used = await this.routeModel.exists({ stops: id });
    if (used) {
      throw new ConflictException(
        'Bu bekat bir yoki bir nechta yo\'nalishda ishlatilgan. Avval yo\'nalishdan olib tashlang.',
      );
    }
    const res = await this.stopModel.deleteOne({ _id: id });
    if (res.deletedCount === 0) throw new NotFoundException(`Bekat topilmadi: ${id}`);
  }
}
