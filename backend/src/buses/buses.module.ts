import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GeometryModule } from '../geometry/geometry.module';
import { Route, RouteSchema } from '../routes/route.schema';
import { Bus, BusSchema } from './bus.schema';
import { BusesController } from './buses.controller';
import { BusesService } from './buses.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Bus.name, schema: BusSchema },
      { name: Route.name, schema: RouteSchema },
    ]),
    GeometryModule,
  ],
  controllers: [BusesController],
  providers: [BusesService],
  exports: [BusesService, MongooseModule],
})
export class BusesModule {}
