import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { mongooseRootModule } from './config/mongoose.config';
import { GeometryModule } from './geometry/geometry.module';
import { StopsModule } from './stops/stops.module';
import { RoutesModule } from './routes/routes.module';
import { BusesModule } from './buses/buses.module';
import { NavigationModule } from './navigation/navigation.module';
import { SimulationModule } from './simulation/simulation.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    mongooseRootModule,
    GeometryModule,
    StopsModule,
    RoutesModule,
    BusesModule,
    NavigationModule,
    SimulationModule,
  ],
})
export class AppModule {}
