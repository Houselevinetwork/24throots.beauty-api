import { Controller, Get, Post, Patch, Delete, Body, Param, Query } from '@nestjs/common';
import { BookingsService } from './bookings.service';

@Controller('bookings')
export class BookingsController {
  constructor(private readonly s: BookingsService) {}
  @Get() findAll() { return this.s.findAll(); }
  @Get('slots') getSlots(@Query('date') date: string) { return this.s.getAvailableSlots(date); }
  @Get('client/:email') findByEmail(@Param('email') email: string) { return this.s.findByEmail(email); }
  @Get(':id') findOne(@Param('id') id: string) { return this.s.findOne(id); }
  @Post() create(@Body() body: any) { return this.s.create(body); }
  @Patch(':id/status') updateStatus(@Param('id') id: string, @Body('status') status: string) { return this.s.updateStatus(id, status); }
  @Patch(':id') update(@Param('id') id: string, @Body() body: any) { return this.s.update(id, body); }
  @Delete(':id') delete(@Param('id') id: string) { return this.s.delete(id); }
}