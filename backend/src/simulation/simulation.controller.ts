import { Controller, Get, Post } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SimulationService } from './simulation.service';

@ApiTags('Simulyator (Demo)')
@Controller('simulation')
export class SimulationController {
  constructor(private readonly simulation: SimulationService) {}

  @Get('status')
  @ApiOperation({ summary: 'Simulyator holati' })
  @ApiOkResponse({ description: 'running, tickMs, ticks' })
  status() {
    return this.simulation.status;
  }

  @Post('start')
  @ApiOperation({ summary: 'Simulyatorni ishga tushirish' })
  start() {
    this.simulation.start();
    return this.simulation.status;
  }

  @Post('stop')
  @ApiOperation({ summary: 'Simulyatorni to\'xtatish' })
  stop() {
    this.simulation.stop();
    return this.simulation.status;
  }
}
