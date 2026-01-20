import { ApiProperty } from '@nestjs/swagger';

class UserInfo {
  @ApiProperty()
  id: string;

  @ApiProperty()
  username: string;

  @ApiProperty()
  email: string;
}

class RoleInfo {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;
}

export class LoginResponseDto {
  @ApiProperty()
  accessToken?: string;

  @ApiProperty()
  refreshToken?: string;

  @ApiProperty()
  tempToken?: string;

  @ApiProperty({ type: UserInfo })
  user: UserInfo;

  @ApiProperty({ type: RoleInfo, required: false })
  role?: RoleInfo;

  @ApiProperty({ type: [RoleInfo], required: false })
  roles?: RoleInfo[];

  @ApiProperty()
  requiresRoleSelection: boolean;
}
