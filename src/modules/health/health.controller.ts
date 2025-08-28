import { Controller, Get, HttpCode } from '@nestjs/common';
import { HealthService } from './health.service';
import { ApiHeader, ApiTags } from '@nestjs/swagger';
import { ApiDefaultResponses } from '../../common/decorator/default-api-response.decorator';

@ApiTags('SYSTEM')
@Controller({
  path: 'health',
  version: '1',
})
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @ApiDefaultResponses()
  @ApiHeader({
    name: 'x-request-id',
    description: 'Unique request identifier',
    required: true,
  })
  @Get()
  @HttpCode(200)
  async getHealth() {
    return await this.healthService.checkAll();
  }
}
