import { Controller, Get, Param, Query } from '@nestjs/common';
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { ArrivalsQueryDto, PlannerQueryDto } from './dto/navigation.dto';
import { NavigationService } from './navigation.service';

@ApiTags('Navigatsiya (Navigation)')
@Controller('navigation')
export class NavigationController {
  constructor(private readonly navigation: NavigationService) {}

  @Get('stops/:stopId/arrivals')
  @ApiOperation({
    summary: 'Bekatga qachon qaysi avtobus kelishi',
    description:
      'Shu bekatdan o\'tadigan faol avtobuslar, yetib kelish vaqti (soniya/daqiqa) va oldida nechta bekat qolgani bo\'yicha.',
  })
  @ApiParam({ name: 'stopId', description: 'Bekat ObjectId' })
  @ApiOkResponse({ description: 'Kelish vaqtlari ro\'yxati' })
  @ApiNotFoundResponse({ description: 'Bekat topilmadi' })
  stopArrivals(
    @Param('stopId', ParseObjectIdPipe) stopId: string,
    @Query() query: ArrivalsQueryDto,
  ) {
    return this.navigation.arrivalsAtStop(stopId, query.limit ?? 10);
  }

  @Get('buses/:busId/eta')
  @ApiOperation({
    summary: 'Bitta avtobus barcha bekatlarga qachon yetadi',
  })
  @ApiParam({ name: 'busId', description: 'Avtobus ObjectId' })
  @ApiOkResponse({ description: 'Har bir bekat uchun ETA' })
  busEta(@Param('busId', ParseObjectIdPipe) busId: string) {
    return this.navigation.busEtas(busId);
  }

  @Get('routes/:routeId/timeline')
  @ApiOperation({
    summary: 'Yo\'nalish bo\'yicha jonli jadval',
    description: 'Har bir bekatga eng yaqin kelayotgan avtobus va uning ETA si.',
  })
  @ApiParam({ name: 'routeId', description: 'Yo\'nalish ObjectId' })
  @ApiOkResponse({ description: 'Bekatlar va keyingi avtobuslar' })
  routeTimeline(@Param('routeId', ParseObjectIdPipe) routeId: string) {
    return this.navigation.routeTimeline(routeId);
  }

  @Get('planner')
  @ApiOperation({
    summary: 'Yo\'nalish rejalash: A bekatdan B bekatga',
    description:
      'Ikkala bekatdan ham o\'tadigan yo\'nalishlar. Javobda kutish, yo\'l vaqti va jami vaqt bor; eng tez variant birinchi.',
  })
  @ApiOkResponse({ description: 'Variantlar ro\'yxati' })
  planner(@Query() query: PlannerQueryDto) {
    return this.navigation.plan(query.fromStopId, query.toStopId);
  }
}
