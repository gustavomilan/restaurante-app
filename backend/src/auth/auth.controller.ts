import { Controller, Post, Body } from '@nestjs/common'
import { AuthService } from './auth.service'

class LoginDto {
  email: string
  senha: string
}

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto.email, dto.senha)
  }
}