import { Controller, Get, Post, Body, Param, Patch, Delete, Headers, UnauthorizedException } from '@nestjs/common';
import { ProfilesService } from './profiles.service';
import { JwtService } from '@nestjs/jwt';

@Controller('profiles')
export class ProfilesController {
  constructor(
    private readonly profilesService: ProfilesService,
    private readonly jwtService: JwtService,
  ) {}

  @Get()
  findAll() { return this.profilesService.findAll(); }

  @Get('me')
  async getMe(@Headers('authorization') auth: string) {
    if (!auth) throw new UnauthorizedException();
    const token = auth.replace('Bearer ', '');
    const decoded = this.jwtService.verify(token);
    return this.profilesService.findByEmail(decoded.email);
  }

  @Get('home/:email')
  async getHomeData(@Param('email') email: string) {
    return this.profilesService.getHomeData(email);
  }

  @Get(':id')
  findOne(@Param('id') id: string) { return this.profilesService.findOne(id); }

  @Post()
  create(@Body() body: any) { return this.profilesService.create(body); }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.profilesService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) { return this.profilesService.remove(id); }
}