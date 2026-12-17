import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Route, RouteSchema } from '../routes/route.schema';
import { Stop, StopSchema } from '../stops/stop.schema';
import { GeometryService } from './geometry.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Route.name, schema: RouteSchema },
      { name: Stop.name, schema: StopSchema },
    ]),
  ],
  providers: [GeometryService],
  exports: [GeometryService],
})
export class GeometryModule {}
