import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FeedController } from './feed.controller';
import { FeedService } from './feed.service';
import { FeedItem, FeedItemSchema } from './schemas/feed.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: FeedItem.name, schema: FeedItemSchema }])],
  controllers: [FeedController],
  providers: [FeedService],
  exports: [FeedService],
})
export class FeedModule {}