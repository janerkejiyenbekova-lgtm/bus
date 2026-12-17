import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { CreateBusDto, UpdateBusLocationDto } from './dto/bus.dto';
import { BusesService, BusView } from './buses.service';

@ApiTags('Avtobuslar (Buses)')
@Controller('buses')
export class BusesController {
  constructor(private readonly busesService: BusesService) {}

  @Get()
  @ApiOperation({ summary: 'Avtobuslar ro\'yxati (ixtiyoriy: yo\'nalish bo\'yicha)' })
  @ApiQuery({ name: 'routeId', required: false })
  @ApiOkResponse({ description: 'Avtobuslar' })
  findAll(@Query('routeId') routeId?: string): Promise<BusView[]> {
    return this.busesService.findAll(routeId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Bitta avtobusning joriy holati' })
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ description: 'Avtobus' })
  @ApiNotFoundResponse({ description: 'Avtobus topilmadi' })
  findOne(@Param('id', ParseObjectIdPipe) id: string): Promise<BusView> {
    return this.busesService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Yangi avtobus qo\'shish' })
  @ApiCreatedResponse({ description: 'Yaratilgan avtobus' })
  @ApiConflictResponse({ description: 'Davlat raqami band' })
  create(@Body() dto: CreateBusDto): Promise<BusView> {
    return this.busesService.create(dto);
  }

  @Patch(':id/location')
  @ApiOperation({
    summary: 'GPS joylashuvni yangilash',
    description:
      'Koordinata yo\'nalish chizig\'iga yopishtiriladi. Javobdagi offRouteMeters — nuqtaning marshrutdan uzoqligi.',
  })
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ description: 'Yangilangan holat' })
  updateLocation(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateBusLocationDto,
  ) {
    return this.busesService.updateLocation(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Avtobusni o\'chirish' })
  @ApiParam({ name: 'id' })
  remove(@Param('id', ParseObjectIdPipe) id: string): Promise<void> {
    return this.busesService.remove(id);
  }
}
