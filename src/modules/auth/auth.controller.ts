import { Body, Controller, HttpCode, Inject, Post } from '@nestjs/common';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';
import { ApiBody, ApiConsumes, ApiHeader, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginRequest } from './dto/login.dto';
import { ApiDefaultResponses } from '../../common/decorator/default-api-response.decorator';

@ApiTags('Auth')
@Controller({
  path: 'auth',
  version: '1',
})
export class AuthController {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER) private logger: Logger,
    private authService: AuthService,
  ) {}

  @ApiHeader({
    name: 'x-request-id',
    description: 'Unique request identifier',
    required: true,
  })
  @ApiDefaultResponses()
  @Post()
  @HttpCode(200)
  async login(@Body() request: LoginRequest): Promise<object | string> {
    this.logger.debug({
      message: `Running Controller AuthController.login(${JSON.stringify(request)})`,
      context: ` AuthController.login`,
    });
    const result = await this.authService.login(request);
    return result;
  }
}
