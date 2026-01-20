import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SelectRoleDto {
  @ApiProperty({ description: 'Role ID to select' })
  @IsUUID()
  roleId: string;
}
