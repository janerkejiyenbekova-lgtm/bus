import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Bus, BusSchema } from '../buses/bus.schema';
import { GeometryModule } from '../geometry/geometry.module';
import { Stop, StopSchema } from '../stops/stop.schema';
import { Route, RouteSchema } from './route.schema';
import { RoutesController } from './routes.controller';
import { RoutesService } from './routes.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Route.name, schema: RouteSchema },
      { name: Stop.name, schema: StopSchema },
      { name: Bus.name, schema: BusSchema },
    ]),
    GeometryModule,
  ],
  controllers: [RoutesController],
  providers: [RoutesService],
  exports: [RoutesService, MongooseModule],
})
export class RoutesModule {}
