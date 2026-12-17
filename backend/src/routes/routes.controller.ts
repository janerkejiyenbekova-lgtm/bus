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
import { CreateRouteDto, UpdateRouteDto } from './dto/route.dto';
import { RoutesService, RouteDetail, RouteListItem } from './routes.service';

@ApiTags('Yo\'nalishlar (Routes)')
@Controller('routes')
export class RoutesController {
  constructor(private readonly routesService: RoutesService) {}

  @Get()
  @ApiOperation({ summary: 'Barcha yo\'nalishlar' })
  @ApiOkResponse({ description: 'Yo\'nalishlar ro\'yxati' })
  findAll(): Promise<RouteListItem[]> {
    return this.routesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Yo\'nalish tafsilotlari — bekatlar tartib bilan' })
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ description: 'Yo\'nalish va uning bekatlari' })
  @ApiNotFoundResponse({ description: 'Yo\'nalish topilmadi' })
  findOne(@Param('id', ParseObjectIdPipe) id: string): Promise<RouteDetail> {
    return this.routesService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Yangi yo\'nalish yaratish' })
  @ApiCreatedResponse({ description: 'Yaratilgan yo\'nalish' })
  @ApiConflictResponse({ description: 'Raqam band' })
  create(@Body() dto: CreateRouteDto): Promise<RouteListItem> {
    return this.routesService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Yo\'nalishni tahrirlash (bekatlar tartibini ham)' })
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ description: 'Yangilangan yo\'nalish' })
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateRouteDto,
  ): Promise<RouteListItem> {
    return this.routesService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Yo\'nalishni o\'chirish (avtobuslari bilan birga)' })
  @ApiParam({ name: 'id' })
  remove(@Param('id', ParseObjectIdPipe) id: string): Promise<void> {
    return this.routesService.remove(id);
  }
}
