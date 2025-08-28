import { HttpException, Inject, Injectable } from '@nestjs/common';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';
import { ValidationService } from '../../common/utils/validation.service';
import { LoginRequest } from './dto/login.dto';
import { LoginResponse } from './dto/response.dto';
import { AuthValidation } from './validation/auth.validation';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../common/database/prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER) private logger: Logger,
    private validationService: ValidationService,
    private jwtService: JwtService,
    private prismaService: PrismaService,
  ) {}

  async login(request: LoginRequest): Promise<LoginResponse> {
    this.logger.debug({
      message: `Login attempt: ${JSON.stringify(request)}`,
      context: 'AuthService.login',
    });

    const loginRequest = this.validationService.validate(
      AuthValidation.CREATE,
      request,
    );

    const user = await this.prismaService.user.findFirst({
      where: { email: loginRequest.email, is_active: 1 },
      select: {
        uuid: true,
        email: true,
        name: true,
        password: true,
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

    if (!user) {
      throw new HttpException('Username or password is wrong!', 401);
    }

    const isPasswordValid = await bcrypt.compare(
      loginRequest.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new HttpException('Username or password is wrong!', 401);
    }

    const roles = user.roles.map((ur) => ur.role.name);
    const permissions = user.roles.flatMap((ur) =>
      ur.role.permissions.map((rp) => rp.permission.name),
    );

    const payload = {
      id: user.uuid,
      email: user.email,
      name: user.name,
      roles,
    };

    this.logger.debug({
      message: `JWT Payload created : ${JSON.stringify(payload)}`,
      context: 'AuthService.login',
    });

    const token = await this.jwtService.signAsync(payload);

    return {
      email: payload.email,
      name: payload.name,
      token,
    };
  }
}
