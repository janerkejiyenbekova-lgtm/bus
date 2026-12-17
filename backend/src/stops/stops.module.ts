import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Route, RouteSchema } from '../routes/route.schema';
import { StopsController } from './stops.controller';
import { StopsService } from './stops.service';
import { Stop, StopSchema } from './stop.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Stop.name, schema: StopSchema },
      { name: Route.name, schema: RouteSchema },
    ]),
  ],
  controllers: [StopsController],
  providers: [StopsService],
  exports: [StopsService, MongooseModule],
})
export class StopsModule {}
