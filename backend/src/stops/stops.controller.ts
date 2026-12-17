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
  ApiTags,
} from '@nestjs/swagger';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import {
  CreateStopDto,
  NearbyStopsQueryDto,
  StopSearchQueryDto,
  UpdateStopDto,
} from './dto/stop.dto';
import { StopsService, StopView } from './stops.service';

@ApiTags('Bekatlar (Stops)')
@Controller('stops')
export class StopsController {
  constructor(private readonly stopsService: StopsService) {}

  @Get()
  @ApiOperation({ summary: 'Barcha bekatlar (nom bo\'yicha qidiruv bilan)' })
  @ApiOkResponse({ description: 'Bekatlar ro\'yxati' })
  findAll(@Query() query: StopSearchQueryDto): Promise<StopView[]> {
    return this.stopsService.findAll(query.search);
  }

  @Get('nearby')
  @ApiOperation({ summary: 'Berilgan koordinata yaqin bekatlar (masofa bo\'yicha tartiblangan)' })
  @ApiOkResponse({ description: 'Yaqin bekatlar, distanceM bilan' })
  nearby(@Query() query: NearbyStopsQueryDto): Promise<StopView[]> {
    return this.stopsService.nearby(query.lat, query.lng, query.radius ?? 500);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Bitta bekatni olish' })
  @ApiParam({ name: 'id', description: 'Bekat ObjectId' })
  @ApiOkResponse({ description: 'Bekat' })
  @ApiNotFoundResponse({ description: 'Bekat topilmadi' })
  findOne(@Param('id', ParseObjectIdPipe) id: string): Promise<StopView> {
    return this.stopsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Yangi bekat qo\'shish' })
  @ApiCreatedResponse({ description: 'Yaratilgan bekat' })
  @ApiConflictResponse({ description: 'Bu kodli bekat mavjud' })
  create(@Body() dto: CreateStopDto): Promise<StopView> {
    return this.stopsService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Bekatni tahrirlash' })
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ description: 'Yangilangan bekat' })
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateStopDto,
  ): Promise<StopView> {
    return this.stopsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Bekatni o\'chirish (yo\'nalishda ishlatilmagan bo\'lsa)' })
  @ApiParam({ name: 'id' })
  @ApiConflictResponse({ description: 'Bekat yo\'nalishda ishlatilgan' })
  remove(@Param('id', ParseObjectIdPipe) id: string): Promise<void> {
    return this.stopsService.remove(id);
  }
}
