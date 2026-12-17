import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsLatitude,
  IsLongitude,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Max,
  Min,
} from 'class-validator';

export class CreateStopDto {
  @ApiProperty({ example: 'Amir Temur xiyoboni', maxLength: 120 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name: string;

  @ApiProperty({ example: 'AMT-04', description: 'Bekat kodi (lotin harf, raqam, tire)' })
  @Transform(({ value }) => (typeof value === 'string' ? value.toUpperCase() : value))
  @IsString()
  @Matches(/^[A-Z0-9-]{2,20}$/, { message: 'code faqat A-Z, 0-9 va "-" dan iborat bo\'lishi kerak' })
  code: string;

  @ApiProperty({ example: 41.3116, description: 'Kenglik (latitude)' })
  @Type(() => Number)
  @IsLatitude()
  lat: number;

  @ApiProperty({ example: 69.2795, description: 'Uzunlik (longitude)' })
  @Type(() => Number)
  @IsLongitude()
  lng: number;
}

export class UpdateStopDto extends PartialType(CreateStopDto) {}

export class StopSearchQueryDto {
  @ApiPropertyOptional({ description: 'Bekat nomi bo\'yicha qidiruv' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}

export class NearbyStopsQueryDto {
  @ApiProperty({ example: 41.3116 })
  @Type(() => Number)
  @IsLatitude()
  lat: number;

  @ApiProperty({ example: 69.2795 })
  @Type(() => Number)
  @IsLongitude()
  lng: number;

  @ApiPropertyOptional({ default: 500, minimum: 10, maximum: 5000, description: 'Radius, metrda' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(10)
  @Max(5000)
  radius?: number;
}
