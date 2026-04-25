import { Controller, Get } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly s: AnalyticsService) {}
  @Get('dashboard') getDashboard() { return this.s.getDashboard(); }
  @Get() findAll() { return this.s.getDashboard(); }
}