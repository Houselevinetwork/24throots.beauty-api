import { Controller, Get, Post, Put, Delete, Body, Param, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { StylistsService } from './stylists.service';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { r2Client, R2_BUCKET, R2_PUBLIC_URL } from '../../config/r2';

@Controller('stylists')
export class StylistsController {
  constructor(private readonly s: StylistsService) {}
  @Get() findAll() { return this.s.findAll(); }
  @Get('seed') seed() { return this.s.seed(); }
  @Get(':id') findOne(@Param('id') id: string) { return this.s.findOne(id); }
  @Post() create(@Body() body: any) { return this.s.create(body); }
  @Put(':id') update(@Param('id') id: string, @Body() body: any) { return this.s.update(id, body); }
  @Delete(':id') delete(@Param('id') id: string) { return this.s.delete(id); }

  @Post(':id/photo')
  @UseInterceptors(FileInterceptor('photo', { storage: memoryStorage() }))
  async uploadPhoto(@Param('id') id: string, @UploadedFile() file: Express.Multer.File) {
    const key = 'stylists/' + id + '-' + Date.now() + '-' + file.originalname;
    await r2Client.send(new PutObjectCommand({ Bucket: R2_BUCKET, Key: key, Body: file.buffer, ContentType: file.mimetype }));
    const photoUrl = R2_PUBLIC_URL + '/' + key;
    return this.s.update(id, { photoUrl });
  }
}