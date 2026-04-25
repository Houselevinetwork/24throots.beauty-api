import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { r2Client, R2_BUCKET, R2_PUBLIC_URL } from '../../config/r2';
import { LookbookItem, LookbookDocument } from './schemas/lookbook.schema';

@Injectable()
export class LookbookService {
  private readonly logger = new Logger(LookbookService.name);

  constructor(
    @InjectModel(LookbookItem.name) private model: Model<LookbookDocument>
  ) {}

  async findAll(gender?: string) {
    const query: any = { published: true };
    if (gender && gender !== 'all') {
      query.$or = [{ gender }, { gender: 'all' }];
    }
    return this.model.find(query).sort({ createdAt: -1 });
  }

  async findOne(id: string) {
    return this.model.findById(id);
  }

  async uploadAndCreate(file: Express.Multer.File, metadata: any) {
    this.logger.log('Uploading to R2: ' + file.originalname);

    const key = 'lookbook/' + Date.now() + '-' + file.originalname.replace(/\s/g, '-');

    await r2Client.send(new PutObjectCommand({
      Bucket: R2_BUCKET,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
    }));

    const imageUrl = R2_PUBLIC_URL + '/' + key;
    this.logger.log('R2 upload complete: ' + imageUrl);

    const doc = await this.model.create({
      title: metadata.title,
      category: metadata.category,
      stylist: metadata.stylist,
      service: metadata.service,
      priceFrom: parseInt(metadata.priceFrom),
      gender: metadata.gender || 'her',
      durationMinutes: parseInt(metadata.durationMinutes) || 60,
      productsUsed: metadata.productsUsed ? JSON.parse(metadata.productsUsed) : [],
      imageUrl,
      r2Key: key,
      published: true,
      saves: 0,
      rating: 5.0,
    });

    this.logger.log('MongoDB record created: ' + doc._id);
    return doc;
  }

  async toggleSave(id: string) {
    const item = await this.model.findById(id);
    if (!item) return null;
    const newSaves = item.saves + 1;
    return this.model.findByIdAndUpdate(id, { saves: newSaves }, { new: true });
  }

  async delete(id: string) {
    return this.model.findByIdAndDelete(id);
  }
}