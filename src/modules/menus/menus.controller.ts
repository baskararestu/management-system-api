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
import { MenusService } from './menus.service';
import { CreateMenuDto, UpdateMenuDto } from './dto';
import { Auth, Roles, CurrentUser } from '../../common/decorators';

@ApiTags('menus')
@Controller('menus')
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  @Get('my-menus')
  @Auth()
  @ApiOperation({ summary: 'Get menu tree for current user role' })
  getMyMenus(@CurrentUser('role') role: { id: string }) {
    return this.menusService.getMenuTreeForRole(role.id);
  }

  @Get('tree')
  @Auth()
  @Roles('Super Admin', 'Admin')
  @ApiOperation({ summary: 'Get complete menu tree (admin)' })
  getMenuTree() {
    return this.menusService.getMenuTree();
  }

  @Post()
  @Auth()
  @Roles('Super Admin', 'Admin')
  @ApiOperation({ summary: 'Create a new menu' })
  create(@Body() createMenuDto: CreateMenuDto) {
    return this.menusService.create(createMenuDto);
  }

  @Get()
  @Auth()
  @ApiOperation({ summary: 'Get all menus (flat list)' })
  findAll() {
    return this.menusService.findAll();
  }

  @Get(':id')
  @Auth()
  @ApiOperation({ summary: 'Get a menu by ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.menusService.findOne(id);
  }

  @Patch(':id')
  @Auth()
  @Roles('Super Admin', 'Admin')
  @ApiOperation({ summary: 'Update a menu' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateMenuDto: UpdateMenuDto,
  ) {
    return this.menusService.update(id, updateMenuDto);
  }

  @Delete(':id')
  @Auth()
  @Roles('Super Admin', 'Admin')
  @ApiOperation({ summary: 'Delete a menu (soft delete)' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.menusService.remove(id);
  }
}
