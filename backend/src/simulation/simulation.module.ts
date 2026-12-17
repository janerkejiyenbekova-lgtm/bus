import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Bus, BusSchema } from '../buses/bus.schema';
import { GeometryModule } from '../geometry/geometry.module';
import { SimulationController } from './simulation.controller';
import { SimulationService } from './simulation.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: Bus.name, schema: BusSchema }]), GeometryModule],
  controllers: [SimulationController],
  providers: [SimulationService],
})
export class SimulationModule {}
