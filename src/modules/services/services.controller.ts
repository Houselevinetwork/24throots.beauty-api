import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { ServicesService } from './services.service';

@Controller('services')
export class ServicesController {
  constructor(private readonly s: ServicesService) {}
  @Get() findAll(@Query('gender') gender?: string) { return this.s.findAll(gender); }
  @Get('seed') seed() { return this.s.seed(); }
  @Get(':id') findOne(@Param('id') id: string) { return this.s.findOne(id); }
  @Post() create(@Body() body: any) { return this.s.create(body); }
  @Put(':id') update(@Param('id') id: string, @Body() body: any) { return this.s.update(id, body); }
  @Delete(':id') delete(@Param('id') id: string) { return this.s.delete(id); }
}