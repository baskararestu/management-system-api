import { DataSource } from 'typeorm';
import { User } from '../modules/users/entities/user.entity';
import { Role, UserRole } from '../modules/roles/entities';
import { Menu } from '../modules/menus/entities/menu.entity';
import { RoleAccess } from '../modules/access-control/entities/role-access.entity';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_DATABASE || 'management_system_db',
  entities: [User, Role, UserRole, Menu, RoleAccess],
  synchronize: false,
  logging: true,
});
