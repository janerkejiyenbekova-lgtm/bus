import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsMongoId, IsOptional, Max, Min } from 'class-validator';

export class ArrivalsQueryDto {
  @ApiPropertyOptional({ default: 10, minimum: 1, maximum: 50 })
  @IsOptional()
  @Type(() => Number)
  @Min(1)
  @Max(50)
  limit?: number;
}

export class PlannerQueryDto {
  @ApiProperty({ description: 'Boshlang\'ich bekat ObjectId' })
  @IsMongoId()
  fromStopId: string;

  @ApiProperty({ description: 'Manzil bekati ObjectId' })
  @IsMongoId()
  toStopId: string;
}
