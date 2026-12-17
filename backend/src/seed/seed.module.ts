import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { mongooseRootModule } from '../config/mongoose.config';
import { Bus, BusSchema } from '../buses/bus.schema';
import { Route, RouteSchema } from '../routes/route.schema';
import { Stop, StopSchema } from '../stops/stop.schema';
import { SeedService } from './seed.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    mongooseRootModule,
    MongooseModule.forFeature([
      { name: Stop.name, schema: StopSchema },
      { name: Route.name, schema: RouteSchema },
      { name: Bus.name, schema: BusSchema },
    ]),
  ],
  providers: [SeedService],
})
export class SeedModule {}
