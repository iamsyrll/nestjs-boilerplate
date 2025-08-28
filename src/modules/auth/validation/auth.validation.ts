import z, { ZodType } from 'zod';
import { LoginRequest } from '../dto/login.dto';

export class AuthValidation {
  static readonly CREATE: ZodType<LoginRequest> = z.object({
    email: z.email().min(1).max(100),
    password: z.string().min(1).max(100),
  });
}
