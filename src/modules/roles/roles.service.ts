import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role, UserRole } from './entities';
import { CreateRoleDto, AssignRoleDto } from './dto';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(UserRole)
    private readonly userRoleRepository: Repository<UserRole>,
  ) {}

  async create(createRoleDto: CreateRoleDto): Promise<Role> {
    const existing = await this.roleRepository.findOne({
      where: { name: createRoleDto.name },
    });

    if (existing) {
      throw new ConflictException(`Role "${createRoleDto.name}" already exists`);
    }

    const role = this.roleRepository.create(createRoleDto);
    return this.roleRepository.save(role);
  }

  async findAll(): Promise<Role[]> {
    return this.roleRepository.find({ where: { isActive: true } });
  }

  async findOne(id: string): Promise<Role> {
    const role = await this.roleRepository.findOne({ where: { id } });
    if (!role) {
      throw new NotFoundException(`Role with ID ${id} not found`);
    }
    return role;
  }

  async update(id: string, updateData: Partial<CreateRoleDto>): Promise<Role> {
    const role = await this.findOne(id);
    Object.assign(role, updateData);
    return this.roleRepository.save(role);
  }

  async remove(id: string): Promise<void> {
    const role = await this.findOne(id);
    role.isActive = false;
    await this.roleRepository.save(role);
  }

  async assignRoleToUser(assignRoleDto: AssignRoleDto): Promise<UserRole> {
    const existing = await this.userRoleRepository.findOne({
      where: {
        userId: assignRoleDto.userId,
        roleId: assignRoleDto.roleId,
      },
    });

    if (existing) {
      throw new ConflictException('User already has this role');
    }

    // If this is set as default, unset other defaults
    if (assignRoleDto.isDefault) {
      await this.userRoleRepository.update(
        { userId: assignRoleDto.userId },
        { isDefault: false },
      );
    }

    const userRole = this.userRoleRepository.create(assignRoleDto);
    return this.userRoleRepository.save(userRole);
  }

  async removeRoleFromUser(userId: string, roleId: string): Promise<void> {
    const userRole = await this.userRoleRepository.findOne({
      where: { userId, roleId },
    });

    if (!userRole) {
      throw new NotFoundException('User does not have this role');
    }

    await this.userRoleRepository.remove(userRole);
  }

  async getUserRoles(userId: string): Promise<Role[]> {
    const userRoles = await this.userRoleRepository.find({
      where: { userId },
      relations: ['role'],
    });

    return userRoles.map((ur) => ur.role);
  }
}
