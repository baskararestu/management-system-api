import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import { RolesService } from '../roles/roles.service';
import { User } from '../users/entities/user.entity';
import { LoginDto, SelectRoleDto, LoginResponseDto } from './dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly rolesService: RolesService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async validateUser(username: string, password: string): Promise<User | null> {
    const user = await this.usersService.findByUsernameOrEmail(username);
    if (!user || !user.isActive) {
      return null;
    }

    const isPasswordValid = await this.usersService.validatePassword(
      user,
      password,
    );
    if (!isPasswordValid) {
      return null;
    }

    return user;
  }

  async login(loginDto: LoginDto): Promise<LoginResponseDto> {
    const user = await this.validateUser(loginDto.username, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Invalid username or password');
    }

    const roles = await this.rolesService.getUserRoles(user.id);

    if (roles.length === 0) {
      throw new ForbiddenException('User has no roles assigned');
    }

    // Single role: return access token immediately
    if (roles.length === 1) {
      const role = roles[0];
      const tokens = await this.generateTokens(user, role.id, role.name);

      return {
        ...tokens,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
        },
        role: {
          id: role.id,
          name: role.name,
        },
        requiresRoleSelection: false,
      };
    }

    // Multiple roles: return temp token for role selection
    const tempToken = await this.generateTempToken(user);

    return {
      tempToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
      roles: roles.map((r) => ({ id: r.id, name: r.name })),
      requiresRoleSelection: true,
    };
  }

  async selectRole(
    userId: string,
    selectRoleDto: SelectRoleDto,
  ): Promise<{ accessToken: string; refreshToken: string; role: { id: string; name: string } }> {
    const user = await this.usersService.findOne(userId);
    const roles = await this.rolesService.getUserRoles(userId);

    const selectedRole = roles.find((r) => r.id === selectRoleDto.roleId);
    if (!selectedRole) {
      throw new ForbiddenException('User does not have this role');
    }

    const tokens = await this.generateTokens(
      user,
      selectedRole.id,
      selectedRole.name,
    );

    return {
      ...tokens,
      role: {
        id: selectedRole.id,
        name: selectedRole.name,
      },
    };
  }

  async getProfile(userId: string, roleId?: string) {
    const user = await this.usersService.findOne(userId);
    const roles = await this.rolesService.getUserRoles(userId);

    const currentRole = roleId
      ? roles.find((r) => r.id === roleId)
      : null;

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
      currentRole: currentRole
        ? { id: currentRole.id, name: currentRole.name }
        : null,
      availableRoles: roles.map((r) => ({ id: r.id, name: r.name })),
    };
  }

  private async generateTokens(
    user: User,
    roleId: string,
    roleName: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const accessPayload: JwtPayload = {
      sub: user.id,
      username: user.username,
      roleId,
      roleName,
      type: 'access',
    };

    const refreshPayload: JwtPayload = {
      sub: user.id,
      username: user.username,
      roleId,
      roleName,
      type: 'refresh',
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(accessPayload as object, {
        expiresIn: '15m',
      }),
      this.jwtService.signAsync(refreshPayload as object, {
        expiresIn: '7d',
      }),
    ]);

    return { accessToken, refreshToken };
  }

  private async generateTempToken(user: User): Promise<string> {
    const payload: JwtPayload = {
      sub: user.id,
      username: user.username,
      type: 'temp',
    };

    return this.jwtService.signAsync(payload as object, {
      expiresIn: '5m',
    });
  }
}
