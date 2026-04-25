import { Controller, Get, Post, Delete, Param, Query, Body, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { FeedService } from './feed.service';

@Controller('feed')
export class FeedController {
  constructor(private readonly s: FeedService) {}
  @Get() getPersonalized(@Query('gender') gender = 'her') { return this.s.getPersonalized(gender); }
  @Get('all') findAll() { return this.s.findAll(); }
  @Post(':id/view') view(@Param('id') id: string) { return this.s.incrementView(id); }
  @Post(':id/save') save(@Param('id') id: string) { return this.s.toggleSave(id); }
  @Post(':id/boost') boost(@Param('id') id: string, @Body('score') score: number) { return this.s.boost(id, score); }
  @Delete(':id') delete(@Param('id') id: string) { return this.s.delete(id); }

  @Post('upload')
  @UseInterceptors(FileInterceptor('video', { storage: memoryStorage() }))
  upload(@UploadedFile() file: Express.Multer.File, @Body() body: any) {
    return this.s.uploadVideo(file.buffer, body);
  }
}