import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AccessControlService } from './access-control.service';
import { AssignAccessDto, RevokeAccessDto } from './dto';
import { Auth, Roles } from '../../common/decorators';

@ApiTags('access-control')
@Controller('access-control')
export class AccessControlController {
  constructor(private readonly accessControlService: AccessControlService) {}

  @Post('assign')
  @Auth()
  @Roles('Super Admin', 'Admin')
  @ApiOperation({ summary: 'Assign menu access to a role' })
  assignAccess(@Body() assignAccessDto: AssignAccessDto) {
    return this.accessControlService.assignAccess(assignAccessDto);
  }

  @Delete('revoke')
  @Auth()
  @Roles('Super Admin', 'Admin')
  @ApiOperation({ summary: 'Revoke menu access from a role' })
  revokeAccess(@Body() revokeAccessDto: RevokeAccessDto) {
    return this.accessControlService.revokeAccess(revokeAccessDto);
  }

  @Get('role/:roleId')
  @Auth()
  @ApiOperation({ summary: 'Get all menu access for a role' })
  getAccessByRole(@Param('roleId', ParseUUIDPipe) roleId: string) {
    return this.accessControlService.getAccessByRole(roleId);
  }

  @Get('menu/:menuId')
  @Auth()
  @ApiOperation({ summary: 'Get all role access for a menu' })
  getAccessByMenu(@Param('menuId', ParseUUIDPipe) menuId: string) {
    return this.accessControlService.getAccessByMenu(menuId);
  }
}
