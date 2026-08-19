import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { AuthService, PublicUser } from './auth.service';
import { AuthCredentialsDto } from './dto/auth-credentials.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  signup(@Body() dto: AuthCredentialsDto): Promise<PublicUser> {
    return this.authService.signup(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: AuthCredentialsDto): Promise<PublicUser> {
    return this.authService.login(dto);
  }
}
