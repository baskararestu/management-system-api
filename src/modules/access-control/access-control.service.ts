import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RoleAccess } from './entities/role-access.entity';
import { AssignAccessDto, RevokeAccessDto } from './dto';

@Injectable()
export class AccessControlService {
  constructor(
    @InjectRepository(RoleAccess)
    private readonly roleAccessRepository: Repository<RoleAccess>,
  ) {}

  async assignAccess(assignAccessDto: AssignAccessDto): Promise<RoleAccess> {
    const existing = await this.roleAccessRepository.findOne({
      where: {
        roleId: assignAccessDto.roleId,
        menuId: assignAccessDto.menuId,
      },
    });

    if (existing) {
      throw new ConflictException('Role already has access to this menu');
    }

    const roleAccess = this.roleAccessRepository.create(assignAccessDto);
    return this.roleAccessRepository.save(roleAccess);
  }

  async revokeAccess(revokeAccessDto: RevokeAccessDto): Promise<void> {
    const roleAccess = await this.roleAccessRepository.findOne({
      where: {
        roleId: revokeAccessDto.roleId,
        menuId: revokeAccessDto.menuId,
      },
    });

    if (!roleAccess) {
      throw new NotFoundException('Role does not have access to this menu');
    }

    await this.roleAccessRepository.remove(roleAccess);
  }

  async getAccessByRole(roleId: string): Promise<RoleAccess[]> {
    return this.roleAccessRepository.find({
      where: { roleId },
      relations: ['menu'],
    });
  }

  async getAccessByMenu(menuId: string): Promise<RoleAccess[]> {
    return this.roleAccessRepository.find({
      where: { menuId },
      relations: ['role'],
    });
  }

  async hasAccess(roleId: string, menuId: string): Promise<boolean> {
    const access = await this.roleAccessRepository.findOne({
      where: { roleId, menuId },
    });
    return !!access;
  }
}
