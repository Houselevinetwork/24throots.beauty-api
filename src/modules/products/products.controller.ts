import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { ProductsService } from './products.service';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { r2Client, R2_BUCKET, R2_PUBLIC_URL } from '../../config/r2';

@Controller('products')
export class ProductsController {
  constructor(private readonly s: ProductsService) {}
  @Get() findAll(@Query('gender') g?: string, @Query('category') c?: string) { return this.s.findAll(g, c); }
  @Get(':id') findOne(@Param('id') id: string) { return this.s.findOne(id); }
  @Delete(':id') delete(@Param('id') id: string) { return this.s.delete(id); }

  @Post('upload')
  @UseInterceptors(FileInterceptor('image', { storage: memoryStorage() }))
  async createWithImage(@UploadedFile() file: Express.Multer.File, @Body() body: any) {
    let imageUrl = '';
    if (file) {
      const key = 'products/' + Date.now() + '-' + file.originalname.replace(/\s/g, '-');
      await r2Client.send(new PutObjectCommand({ Bucket: R2_BUCKET, Key: key, Body: file.buffer, ContentType: file.mimetype }));
      imageUrl = R2_PUBLIC_URL + '/' + key;
    }
    return this.s.create({ ...body, imageUrl, price: parseInt(body.price), comparePrice: body.comparePrice ? parseInt(body.comparePrice) : undefined });
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) { return this.s.update(id, body); }
}