import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type StopDocument = HydratedDocument<Stop>;

@Schema({ timestamps: true, collection: 'stops' })
export class Stop {
  @Prop({ required: true, trim: true })
  name: string;

  /** Bekatning qisqa kodi, masalan "CHR-01" */
  @Prop({ required: true, unique: true, uppercase: true, trim: true })
  code: string;

  @Prop({ required: true, min: -90, max: 90 })
  lat: number;

  @Prop({ required: true, min: -180, max: 180 })
  lng: number;
}

export const StopSchema = SchemaFactory.createForClass(Stop);
