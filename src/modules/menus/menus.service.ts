import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Menu } from './entities/menu.entity';
import { CreateMenuDto, UpdateMenuDto, MenuTreeDto } from './dto';

@Injectable()
export class MenusService {
  constructor(
    @InjectRepository(Menu)
    private readonly menuRepository: Repository<Menu>,
  ) {}

  async create(createMenuDto: CreateMenuDto): Promise<Menu> {
    const existing = await this.menuRepository.findOne({
      where: { code: createMenuDto.code },
    });

    if (existing) {
      throw new ConflictException(`Menu with code "${createMenuDto.code}" already exists`);
    }

    const menu = this.menuRepository.create(createMenuDto);
    return this.menuRepository.save(menu);
  }

  async findAll(): Promise<Menu[]> {
    return this.menuRepository.find({
      where: { isActive: true },
      order: { orderIndex: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Menu> {
    const menu = await this.menuRepository.findOne({
      where: { id },
      relations: ['children'],
    });

    if (!menu) {
      throw new NotFoundException(`Menu with ID ${id} not found`);
    }

    return menu;
  }

  async update(id: string, updateMenuDto: UpdateMenuDto): Promise<Menu> {
    const menu = await this.findOne(id);
    Object.assign(menu, updateMenuDto);
    return this.menuRepository.save(menu);
  }

  async remove(id: string): Promise<void> {
    const menu = await this.findOne(id);
    menu.isActive = false;
    await this.menuRepository.save(menu);
  }

  async getMenuTree(): Promise<MenuTreeDto[]> {
    const rootMenus = await this.menuRepository.find({
      where: { parentId: IsNull(), isActive: true },
      order: { orderIndex: 'ASC' },
    });

    return Promise.all(rootMenus.map((menu) => this.buildMenuTree(menu)));
  }

  async getMenuTreeForRole(roleId: string): Promise<MenuTreeDto[]> {
    // Get all menus that the role has access to
    const accessibleMenus = await this.menuRepository
      .createQueryBuilder('menu')
      .innerJoin('menu.roleAccesses', 'access')
      .where('access.roleId = :roleId', { roleId })
      .andWhere('menu.isActive = :isActive', { isActive: true })
      .orderBy('menu.orderIndex', 'ASC')
      .getMany();

    // Get unique parent IDs to include parent menus
    const menuIds = new Set(accessibleMenus.map((m) => m.id));
    const parentIds = accessibleMenus
      .filter((m) => m.parentId)
      .map((m) => m.parentId as string);

    // Include parent menus recursively
    await this.includeParentMenus(parentIds, menuIds);

    // Rebuild tree with only accessible menus and their parents
    const allAccessibleMenus = await this.menuRepository.find({
      where: { isActive: true },
    });

    const filteredMenus = allAccessibleMenus.filter((m) => menuIds.has(m.id));
    return this.buildTreeFromFlatList(filteredMenus);
  }

  private async includeParentMenus(
    parentIds: string[],
    menuIds: Set<string>,
  ): Promise<void> {
    for (const parentId of parentIds) {
      if (!menuIds.has(parentId)) {
        menuIds.add(parentId);
        const parent = await this.menuRepository.findOne({
          where: { id: parentId },
        });
        if (parent?.parentId) {
          await this.includeParentMenus([parent.parentId], menuIds);
        }
      }
    }
  }

  private async buildMenuTree(menu: Menu): Promise<MenuTreeDto> {
    const children = await this.menuRepository.find({
      where: { parentId: menu.id, isActive: true },
      order: { orderIndex: 'ASC' },
    });

    return {
      id: menu.id,
      code: menu.code,
      title: menu.title,
      path: menu.path,
      icon: menu.icon,
      order: menu.orderIndex,
      children: await Promise.all(children.map((child) => this.buildMenuTree(child))),
    };
  }

  private buildTreeFromFlatList(menus: Menu[]): MenuTreeDto[] {
    const menuMap = new Map<string, MenuTreeDto>();
    const rootMenus: MenuTreeDto[] = [];

    // Create map of all menus
    menus.forEach((menu) => {
      menuMap.set(menu.id, {
        id: menu.id,
        code: menu.code,
        title: menu.title,
        path: menu.path,
        icon: menu.icon,
        order: menu.orderIndex,
        children: [],
      });
    });

    // Build tree structure
    menus.forEach((menu) => {
      const menuDto = menuMap.get(menu.id)!;
      if (menu.parentId && menuMap.has(menu.parentId)) {
        menuMap.get(menu.parentId)!.children.push(menuDto);
      } else if (!menu.parentId) {
        rootMenus.push(menuDto);
      }
    });

    // Sort children by order
    const sortChildren = (items: MenuTreeDto[]) => {
      items.sort((a, b) => a.order - b.order);
      items.forEach((item) => sortChildren(item.children));
    };

    sortChildren(rootMenus);
    return rootMenus;
  }
}
