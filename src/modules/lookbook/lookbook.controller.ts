import {
  Controller, Get, Post, Delete, Param, Query,
  UseInterceptors, UploadedFile, Body,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { LookbookService } from './lookbook.service';

@Controller('lookbook')
export class LookbookController {
  constructor(private readonly lookbookService: LookbookService) {}

  @Get()
  findAll(@Query('gender') gender?: string) {
    return this.lookbookService.findAll(gender);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.lookbookService.findOne(id);
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('image', { storage: memoryStorage() }))
  upload(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: any,
  ) {
    return this.lookbookService.uploadAndCreate(file, body);
  }

  @Post(':id/save')
  toggleSave(@Param('id') id: string) {
    return this.lookbookService.toggleSave(id);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.lookbookService.delete(id);
  }
}