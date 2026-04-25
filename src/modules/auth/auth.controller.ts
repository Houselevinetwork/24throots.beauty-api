import { Controller, Post, Body, Get, Query, Req } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // Smart email check — auto detects new vs existing
  @Post('check-email')
  checkEmail(@Body('email') email: string) {
    return this.authService.checkAndRoute(email);
  }

  // Legacy endpoints kept for compatibility
  @Post('signup')
  signup(@Body('email') email: string) { return this.authService.initiateSignup(email); }

  @Get('verify')
  verifySignup(@Query('token') token: string, @Query('email') email: string) {
    return this.authService.verifySignupToken(token, email);
  }

  @Post('signin')
  signin(@Body('email') email: string) { return this.authService.initiateSignin(email); }

  @Post('verify-otp')
  verifyOtp(@Body() body: { email: string; code: string }) {
    return this.authService.verifySigninOtp(body.email, body.code);
  }

  @Post('consent')
  saveConsent(@Body('email') email: string, @Req() req: any) {
    const ip = req.headers['x-forwarded-for'] || req.connection?.remoteAddress;
    return this.authService.saveConsent(email, ip);
  }

  // Admin auth
  @Post('admin/login')
  adminLogin(@Body() body: { password: string }) {
    return this.authService.adminLogin(body.password);
  }
}