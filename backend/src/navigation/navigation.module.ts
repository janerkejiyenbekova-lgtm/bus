import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Bus, BusSchema } from '../buses/bus.schema';
import { GeometryModule } from '../geometry/geometry.module';
import { Route, RouteSchema } from '../routes/route.schema';
import { Stop, StopSchema } from '../stops/stop.schema';
import { NavigationController } from './navigation.controller';
import { NavigationService } from './navigation.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Bus.name, schema: BusSchema },
      { name: Route.name, schema: RouteSchema },
      { name: Stop.name, schema: StopSchema },
    ]),
    GeometryModule,
  ],
  controllers: [NavigationController],
  providers: [NavigationService],
})
export class NavigationModule {}
