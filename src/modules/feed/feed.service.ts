import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import axios from 'axios';
import { FeedItem, FeedItemDocument } from './schemas/feed.schema';

@Injectable()
export class FeedService {
  private readonly logger = new Logger(FeedService.name);
  constructor(@InjectModel(FeedItem.name) private model: Model<FeedItemDocument>) {}

  async getPersonalized(gender: string, limit = 20) {
    const q: any = { published: true };
    if (gender && gender !== 'all') q.$or = [{ gender }, { gender: 'all' }];
    return this.model.find(q).sort({ boostScore: -1, createdAt: -1 }).limit(limit);
  }

  async uploadVideo(file: Buffer, metadata: any) {
    this.logger.log('Uploading video to Cloudflare Stream...');
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const token     = process.env.CLOUDFLARE_STREAM_TOKEN;

    if (!accountId || !token || accountId === 'your_cloudflare_account_id_here') {
      this.logger.warn('Cloudflare Stream credentials not set. Creating record without video.');
      return this.model.create({
        title:        metadata.title,
        caption:      metadata.caption || '',
        type:         'reel',
        gender:       metadata.gender  || 'her',
        ctaType:      metadata.ctaType || 'book',
        ctaLabel:     metadata.ctaLabel || 'Book now',
        stylistName:  metadata.stylistName || '',
        published:    true,
        boostScore:   0,
      });
    }

    try {
      const FormData = require('form-data');
      const form = new FormData();
      form.append('file', file, { filename: 'video.mp4', contentType: 'video/mp4' });
      form.append('meta', JSON.stringify({ name: metadata.title }));

      const url = 'https://api.cloudflare.com/client/v4/accounts/' + accountId + '/stream';
      const res = await axios.post(url, form, {
        headers: { ...form.getHeaders(), Authorization: 'Bearer ' + token },
        maxBodyLength: Infinity,
        timeout: 120000,
      });

      const videoData = res.data.result;
      this.logger.log('Cloudflare Stream upload complete: ' + videoData.uid);

      return this.model.create({
        title:              metadata.title,
        caption:            metadata.caption || '',
        type:               'reel',
        cloudflareVideoId:  videoData.uid,
        videoUrl:           videoData.playback?.hls || '',
        thumbnailUrl:       videoData.thumbnail    || '',
        gender:             metadata.gender  || 'her',
        ctaType:            metadata.ctaType || 'book',
        ctaLabel:           metadata.ctaLabel || 'Book now',
        ctaServiceId:       metadata.ctaServiceId,
        stylistName:        metadata.stylistName,
        published: true,
      });
    } catch (err: any) {
      this.logger.error('Cloudflare Stream error: ' + err.message);
      throw err;
    }
  }

  async boost(id: string, score: number) {
    return this.model.findByIdAndUpdate(id, { boostScore: score }, { new: true });
  }
  async incrementView(id: string) {
    return this.model.findByIdAndUpdate(id, { $inc: { views: 1 } });
  }
  async toggleSave(id: string) {
    return this.model.findByIdAndUpdate(id, { $inc: { saves: 1 } }, { new: true });
  }
  async delete(id: string) { return this.model.findByIdAndDelete(id); }
  async findAll() { return this.model.find().sort({ createdAt: -1 }); }
}