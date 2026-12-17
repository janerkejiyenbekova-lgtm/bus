import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Max,
  Min,
} from 'class-validator';

export class CreateRouteDto {
  @ApiProperty({ example: '15', description: 'Yo\'nalish raqami' })
  @Transform(({ value }) => (typeof value === 'string' ? value.toUpperCase() : value))
  @IsString()
  @Matches(/^[A-Z0-9-]{1,10}$/)
  code: string;

  @ApiProperty({ example: 'Chilonzor — Yunusobod' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name: string;

  @ApiPropertyOptional({ default: 20, minimum: 5, maximum: 120, description: 'O\'rtacha tezlik, km/soat' })
  @IsOptional()
  @Type(() => Number)
  @Min(5)
  @Max(120)
  avgSpeedKmh?: number;

  @ApiPropertyOptional({ default: 25, minimum: 0, maximum: 600, description: 'Bekatda to\'xtash, soniya' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(600)
  dwellSeconds?: number;

  @ApiProperty({
    type: [String],
    description: 'Bekat ObjectId lari, tartib bilan (kamida 2 ta, takrorlanmasin)',
    example: ['66b1f0c2a1b2c3d4e5f60001', '66b1f0c2a1b2c3d4e5f60002'],
  })
  @IsArray()
  @ArrayMinSize(2)
  @IsMongoId({ each: true })
  stopIds: string[];
}

export class UpdateRouteDto extends PartialType(CreateRouteDto) {}
