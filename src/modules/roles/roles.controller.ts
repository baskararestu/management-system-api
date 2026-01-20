import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { RolesService } from './roles.service';
import { CreateRoleDto, AssignRoleDto } from './dto';
import { Auth, Roles } from '../../common/decorators';

@ApiTags('roles')
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  @Auth()
  @Roles('Super Admin', 'Admin')
  @ApiOperation({ summary: 'Create a new role' })
  create(@Body() createRoleDto: CreateRoleDto) {
    return this.rolesService.create(createRoleDto);
  }

  @Get()
  @Auth()
  @ApiOperation({ summary: 'Get all roles' })
  findAll() {
    return this.rolesService.findAll();
  }

  @Get(':id')
  @Auth()
  @ApiOperation({ summary: 'Get a role by ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.rolesService.findOne(id);
  }

  @Patch(':id')
  @Auth()
  @Roles('Super Admin', 'Admin')
  @ApiOperation({ summary: 'Update a role' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateData: Partial<CreateRoleDto>,
  ) {
    return this.rolesService.update(id, updateData);
  }

  @Delete(':id')
  @Auth()
  @Roles('Super Admin')
  @ApiOperation({ summary: 'Delete a role (soft delete)' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.rolesService.remove(id);
  }

  @Post('assign')
  @Auth()
  @Roles('Super Admin', 'Admin')
  @ApiOperation({ summary: 'Assign a role to a user' })
  assignRole(@Body() assignRoleDto: AssignRoleDto) {
    return this.rolesService.assignRoleToUser(assignRoleDto);
  }

  @Delete('user/:userId/role/:roleId')
  @Auth()
  @Roles('Super Admin', 'Admin')
  @ApiOperation({ summary: 'Remove a role from a user' })
  removeRole(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Param('roleId', ParseUUIDPipe) roleId: string,
  ) {
    return this.rolesService.removeRoleFromUser(userId, roleId);
  }
}
