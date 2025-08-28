import {
  CanActivate,
  ExecutionContext,
  Injectable,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorator/permission.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const handlerPermissions =
      this.reflector.get<string[]>(PERMISSIONS_KEY, context.getHandler()) || [];
    const classPermissions =
      this.reflector.get<string[]>(PERMISSIONS_KEY, context.getClass()) || [];
    const requiredPermissions = [...classPermissions, ...handlerPermissions];

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new HttpException(
        'Authentication required.',
        HttpStatus.UNAUTHORIZED,
      );
    }

    const hasPermission = requiredPermissions.every((p) =>
      user.permission.includes(p),
    );

    if (!hasPermission) {
      throw new HttpException(
        'Access denied. You do not have permission to access this resource.',
        HttpStatus.FORBIDDEN,
      );
    }

    return true;
  }
}
