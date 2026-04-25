import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
export type FeedItemDocument = FeedItem & Document;

@Schema({ timestamps: true })
export class FeedItem {
  @Prop({ required: true }) title: string;
  @Prop() caption: string;
  @Prop({ default: 'reel' }) type: string;
  @Prop() cloudflareVideoId?: string;
  @Prop() videoUrl?: string;
  @Prop() thumbnailUrl?: string;
  @Prop({ default: 'her' }) gender: string;
  @Prop({ default: 'book' }) ctaType: string;
  @Prop({ default: 'Book now' }) ctaLabel: string;
  @Prop() ctaServiceId?: string;
  @Prop() ctaProductId?: string;
  @Prop() stylistName?: string;
  @Prop({ default: 0 }) views: number;
  @Prop({ default: 0 }) saves: number;
  @Prop({ default: true }) published: boolean;
  @Prop({ default: 0 }) boostScore: number;
}
export const FeedItemSchema = SchemaFactory.createForClass(FeedItem);