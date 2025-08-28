import { ApiProperty } from '@nestjs/swagger';

export class LoginRequest {
  @ApiProperty({
    default: 'superadmin@example.com',
  })
  email: string;

  @ApiProperty({
    default: 'superadmin123',
  })
  password: string;
}
