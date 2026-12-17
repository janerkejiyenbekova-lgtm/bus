import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsLatitude,
  IsLongitude,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
} from 'class-validator';

export class CreateBusDto {
  @ApiProperty({ example: '01 A 123 BA', description: 'Davlat raqami' })
  @Transform(({ value }) => (typeof value === 'string' ? value.toUpperCase() : value))
  @IsString()
  @Length(4, 15)
  plateNumber: string;

  @ApiProperty({ description: 'Yo\'nalish ObjectId' })
  @IsMongoId()
  routeId: string;
}

/** GPS qurilmadan kelgan joriy holat */
export class UpdateBusLocationDto {
  @ApiProperty({ example: 41.3116, description: 'GPS kenglik' })
  @Type(() => Number)
  @IsLatitude()
  lat: number;

  @ApiProperty({ example: 69.2795, description: 'GPS uzunlik' })
  @Type(() => Number)
  @IsLongitude()
  lng: number;

  @ApiPropertyOptional({ example: 24, minimum: 0, maximum: 150, description: 'Joriy tezlik, km/soat' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(150)
  speedKmh?: number;
}
