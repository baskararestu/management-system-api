import { ApiProperty } from '@nestjs/swagger';

export class MenuTreeDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  code: string;

  @ApiProperty()
  title: string;

  @ApiProperty({ nullable: true })
  path: string | null;

  @ApiProperty({ nullable: true })
  icon: string | null;

  @ApiProperty()
  order: number;

  @ApiProperty({ type: () => [MenuTreeDto] })
  children: MenuTreeDto[];
}
