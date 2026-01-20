export interface JwtPayload {
  sub: string;        // user ID
  username: string;
  roleId?: string;    // selected role ID (null for temp token)
  roleName?: string;  // selected role name
  type: 'access' | 'refresh' | 'temp';
}
