import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes, Types } from 'mongoose';
import { Route } from '../routes/route.schema';

export type BusDocument = HydratedDocument<Bus>;

@Schema({ timestamps: true, collection: 'buses' })
export class Bus {
  @Prop({ required: true, unique: true, uppercase: true, trim: true })
  plateNumber: string;

  @Prop({ type: SchemaTypes.ObjectId, ref: Route.name, required: true, index: true })
  route: Types.ObjectId;

  /** Avtobusning yo'nalish boshidan bosib o'tgan masofasi, metr */
  @Prop({ type: Number, default: 0, min: 0 })
  routeDistanceM: number;

  /** Oxirgi ma'lum tezlik, km/soat (0 = noma'lum) */
  @Prop({ type: Number, default: 0, min: 0 })
  speedKmh: number;

  @Prop({ type: Number, min: -90, max: 90 })
  lat: number;

  @Prop({ type: Number, min: -180, max: 180 })
  lng: number;

  /** Oxirgi GPS signali (yoki simulyator yangilanishi) vaqti */
  @Prop({ type: Date, default: () => new Date() })
  lastSeenAt: Date;

  /** simulation — demo harakat; gps — haqiqiy qurilmadan kelgan ma'lumot */
  @Prop({ type: String, enum: ['simulation', 'gps'], default: 'simulation' })
  source: 'simulation' | 'gps';

  @Prop({ type: Boolean, default: true })
  isActive: boolean;
}

export const BusSchema = SchemaFactory.createForClass(Bus);
