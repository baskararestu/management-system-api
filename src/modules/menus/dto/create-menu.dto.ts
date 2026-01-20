import { IsString, IsNotEmpty, IsOptional, IsUUID, IsInt, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateMenuDto {
  @ApiProperty({ example: 'DASHBOARD', description: 'Unique menu code' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 'Dashboard', description: 'Menu title' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ example: '/dashboard', description: 'Menu path/route' })
  @IsString()
  @IsOptional()
  path?: string;

  @ApiPropertyOptional({ example: 'dashboard', description: 'Icon name' })
  @IsString()
  @IsOptional()
  icon?: string;

  @ApiPropertyOptional({ description: 'Parent menu ID (for nested menus)' })
  @IsUUID()
  @IsOptional()
  parentId?: string;

  @ApiPropertyOptional({ example: 0, description: 'Display order' })
  @IsInt()
  @Min(0)
  @IsOptional()
  orderIndex?: number;
}
