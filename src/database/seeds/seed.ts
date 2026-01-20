import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../../modules/users/entities/user.entity';
import { Role, UserRole } from '../../modules/roles/entities';
import { Menu } from '../../modules/menus/entities/menu.entity';
import { RoleAccess } from '../../modules/access-control/entities';

interface MenuSeed {
  code: string;
  title: string;
  path: string;
  icon?: string;
  order: number;
  children?: MenuSeed[];
}

const menuSeeds: MenuSeed[] = [
  {
    code: 'MENU_1', title: 'Menu 1', path: '/menu-1', icon: 'folder', order: 1,
    children: [
      { code: 'MENU_1_1', title: 'Menu 1.1', path: '/menu-1/sub-1', order: 1 },
      {
        code: 'MENU_1_2', title: 'Menu 1.2', path: '/menu-1/sub-2', order: 2,
        children: [
          { code: 'MENU_1_2_1', title: 'Menu 1.2.1', path: '/menu-1/sub-2/item-1', order: 1 },
          { code: 'MENU_1_2_2', title: 'Menu 1.2.2', path: '/menu-1/sub-2/item-2', order: 2 },
        ],
      },
      {
        code: 'MENU_1_3', title: 'Menu 1.3', path: '/menu-1/sub-3', order: 3,
        children: [
          { code: 'MENU_1_3_1', title: 'Menu 1.3.1', path: '/menu-1/sub-3/item-1', order: 1 },
        ],
      },
    ],
  },
  {
    code: 'MENU_2', title: 'Menu 2', path: '/menu-2', icon: 'settings', order: 2,
    children: [
      { code: 'MENU_2_1', title: 'Menu 2.1', path: '/menu-2/sub-1', order: 1 },
      {
        code: 'MENU_2_2', title: 'Menu 2.2', path: '/menu-2/sub-2', order: 2,
        children: [
          { code: 'MENU_2_2_1', title: 'Menu 2.2.1', path: '/menu-2/sub-2/item-1', order: 1 },
          {
            code: 'MENU_2_2_2', title: 'Menu 2.2.2', path: '/menu-2/sub-2/item-2', order: 2,
            children: [
              { code: 'MENU_2_2_2_1', title: 'Menu 2.2.2.1', path: '/menu-2/sub-2/item-2/deep-1', order: 1 },
              { code: 'MENU_2_2_2_2', title: 'Menu 2.2.2.2', path: '/menu-2/sub-2/item-2/deep-2', order: 2 },
            ],
          },
        ],
      },
      { code: 'MENU_2_3', title: 'Menu 2.3', path: '/menu-2/sub-3', order: 3 },
    ],
  },
  {
    code: 'MENU_3', title: 'Menu 3', path: '/menu-3', icon: 'users', order: 3,
    children: [
      { code: 'MENU_3_1', title: 'Menu 3.1', path: '/menu-3/sub-1', order: 1 },
      { code: 'MENU_3_2', title: 'Menu 3.2', path: '/menu-3/sub-2', order: 2 },
    ],
  },
];

const roleSeeds = [
  { name: 'Super Admin', description: 'Full system access' },
  { name: 'Admin', description: 'Administrative access' },
  { name: 'Manager', description: 'Management access' },
  { name: 'Staff', description: 'Basic access' },
];

const userSeeds = [
  {
    username: 'superadmin',
    email: 'superadmin@system.local',
    password: 'SuperAdmin123!',
    roles: ['Super Admin'],
  },
  {
    username: 'admin',
    email: 'admin@system.local',
    password: 'Admin123!',
    roles: ['Admin'],
  },
  {
    username: 'multiuser',
    email: 'multi@system.local',
    password: 'MultiUser123!',
    roles: ['Admin', 'Manager'],
  },
  {
    username: 'staff',
    email: 'staff@system.local',
    password: 'Staff123!',
    roles: ['Staff'],
  },
];

async function seedMenus(
  dataSource: DataSource,
  menus: MenuSeed[],
  parentId: string | null = null,
): Promise<Menu[]> {
  const menuRepo = dataSource.getRepository(Menu);
  const createdMenus: Menu[] = [];

  for (const menuData of menus) {
    const menu = menuRepo.create({
      code: menuData.code,
      title: menuData.title,
      path: menuData.path,
      icon: menuData.icon || null,
      orderIndex: menuData.order,
      parentId,
    });

    const savedMenu = await menuRepo.save(menu);
    createdMenus.push(savedMenu);

    if (menuData.children && menuData.children.length > 0) {
      const childMenus = await seedMenus(dataSource, menuData.children, savedMenu.id);
      createdMenus.push(...childMenus);
    }
  }

  return createdMenus;
}

export async function runSeeds(dataSource: DataSource): Promise<void> {
  console.log('🌱 Starting database seeding...');

  const roleRepo = dataSource.getRepository(Role);
  const userRepo = dataSource.getRepository(User);
  const userRoleRepo = dataSource.getRepository(UserRole);
  const roleAccessRepo = dataSource.getRepository(RoleAccess);

  // Seed roles
  console.log('Creating roles...');
  const roles: Record<string, Role> = {};
  for (const roleData of roleSeeds) {
    let role = await roleRepo.findOne({ where: { name: roleData.name } });
    if (!role) {
      role = roleRepo.create(roleData);
      role = await roleRepo.save(role);
    }
    roles[roleData.name] = role;
  }
  console.log(`✅ Created ${Object.keys(roles).length} roles`);

  // Seed menus
  console.log('Creating menus...');
  const existingMenus = await dataSource.getRepository(Menu).count();
  let allMenus: Menu[] = [];
  if (existingMenus === 0) {
    allMenus = await seedMenus(dataSource, menuSeeds);
    console.log(`✅ Created ${allMenus.length} menus`);
  } else {
    allMenus = await dataSource.getRepository(Menu).find();
    console.log(`⏭️ Menus already exist (${existingMenus})`);
  }

  // Seed users
  console.log('Creating users...');
  for (const userData of userSeeds) {
    let user = await userRepo.findOne({ where: { username: userData.username } });
    if (!user) {
      const passwordHash = await bcrypt.hash(userData.password, 10);
      user = userRepo.create({
        username: userData.username,
        email: userData.email,
        passwordHash,
      });
      user = await userRepo.save(user);

      // Assign roles
      for (let i = 0; i < userData.roles.length; i++) {
        const roleName = userData.roles[i];
        const role = roles[roleName];
        if (role) {
          const userRole = userRoleRepo.create({
            userId: user.id,
            roleId: role.id,
            isDefault: i === 0,
          });
          await userRoleRepo.save(userRole);
        }
      }
      console.log(`  Created user: ${userData.username} with roles: ${userData.roles.join(', ')}`);
    }
  }

  // Assign menu access to roles
  console.log('Assigning menu access...');
  
  // Super Admin gets all menus
  const superAdminRole = roles['Super Admin'];
  for (const menu of allMenus) {
    const exists = await roleAccessRepo.findOne({
      where: { roleId: superAdminRole.id, menuId: menu.id },
    });
    if (!exists) {
      await roleAccessRepo.save(
        roleAccessRepo.create({ roleId: superAdminRole.id, menuId: menu.id }),
      );
    }
  }

  // Admin gets Menu 1 and Menu 2
  const adminRole = roles['Admin'];
  const adminMenus = allMenus.filter((m) => m.code.startsWith('MENU_1') || m.code.startsWith('MENU_2'));
  for (const menu of adminMenus) {
    const exists = await roleAccessRepo.findOne({
      where: { roleId: adminRole.id, menuId: menu.id },
    });
    if (!exists) {
      await roleAccessRepo.save(
        roleAccessRepo.create({ roleId: adminRole.id, menuId: menu.id }),
      );
    }
  }

  // Manager gets Menu 1 only
  const managerRole = roles['Manager'];
  const managerMenus = allMenus.filter((m) => m.code.startsWith('MENU_1'));
  for (const menu of managerMenus) {
    const exists = await roleAccessRepo.findOne({
      where: { roleId: managerRole.id, menuId: menu.id },
    });
    if (!exists) {
      await roleAccessRepo.save(
        roleAccessRepo.create({ roleId: managerRole.id, menuId: menu.id }),
      );
    }
  }

  // Staff gets Menu 3 only
  const staffRole = roles['Staff'];
  const staffMenus = allMenus.filter((m) => m.code.startsWith('MENU_3'));
  for (const menu of staffMenus) {
    const exists = await roleAccessRepo.findOne({
      where: { roleId: staffRole.id, menuId: menu.id },
    });
    if (!exists) {
      await roleAccessRepo.save(
        roleAccessRepo.create({ roleId: staffRole.id, menuId: menu.id }),
      );
    }
  }

  console.log('✅ Menu access assigned');
  console.log('🎉 Database seeding completed!');
}
