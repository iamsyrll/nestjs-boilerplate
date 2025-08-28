import {
  Injectable,
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../database/prisma/prisma.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private prismaService: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers['authorization'];

    if (!authHeader) {
      throw new HttpException(
        'Missing authorization header.',
        HttpStatus.UNAUTHORIZED,
      );
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      throw new HttpException('Token is missing.', HttpStatus.UNAUTHORIZED);
    }

    try {
      const decoded = this.jwtService.verify(token) as JwtPayload;

      const user = await this.prismaService.user.findFirst({
        where: { email: decoded.email, is_active: 1 },
        select: {
          email: true,
          name: true,
          roles: {
            select: {
              role: {
                select: {
                  name: true,
                  permissions: {
                    select: {
                      permission: { select: { name: true } },
                    },
                  },
                },
              },
            },
          },
        },
      });

      if (!user)
        throw new HttpException(
          'Invalid or expired token YO.',
          HttpStatus.UNAUTHORIZED,
        );

      const roles = user.roles.map((ur) => ur.role.name);
      const permissions = user.roles.flatMap((ur) =>
        ur.role.permissions.map((rp) => rp.permission.name),
      );

      request.user = {
        email: user.email,
        name: user.name,
        roles: roles || [],
        permission: permissions || [],
      };

      return true;
    } catch (err) {
      throw new HttpException(
        'Invalid or expired token.',
        HttpStatus.UNAUTHORIZED,
      );
    }
  }
}
