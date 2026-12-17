import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes, Types } from 'mongoose';
import { Stop } from '../stops/stop.schema';

export type RouteDocument = HydratedDocument<Route>;

/**
 * Avtobus yo'nalishi. `stops` — bekatlarning tartibli ro'yxati.
 * Yo'nalish oxirgi bekatdan birinchisiga qaytadi (aylana marshrut).
 */
@Schema({ timestamps: true, collection: 'routes' })
export class Route {
  @Prop({ required: true, unique: true, uppercase: true, trim: true })
  code: string;

  @Prop({ required: true, trim: true })
  name: string;

  /** Odatiy o'rtacha tezlik, km/soat */
  @Prop({ type: Number, default: 20, min: 5, max: 120 })
  avgSpeedKmh: number;

  /** Har bir oraliq bekatda to'xtash vaqti, soniya */
  @Prop({ type: Number, default: 25, min: 0, max: 600 })
  dwellSeconds: number;

  @Prop({
    type: [{ type: SchemaTypes.ObjectId, ref: Stop.name }],
    default: [],
    validate: [
      (v: Types.ObjectId[]) => v.length >= 2,
      'Yo\'nalishda kamida 2 ta bekat bo\'lishi kerak',
    ],
  })
  stops: Types.ObjectId[];
}

export const RouteSchema = SchemaFactory.createForClass(Route);
