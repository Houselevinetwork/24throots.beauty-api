import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
export type StylistDocument = Stylist & Document;

@Schema({ timestamps: true })
export class Stylist {
  @Prop({ required: true }) name: string;
  @Prop({ required: true }) role: string;
  @Prop() bio?: string;
  @Prop() photoUrl?: string;
  @Prop([String]) specialties: string[];
  @Prop({ default: 5.0 }) rating: number;
  @Prop({ default: 0 }) reviewCount: number;
  @Prop({ default: 0 }) yearsExperience: number;
  @Prop({ default: true }) available: boolean;
  @Prop([String]) availableDays: string[];
  @Prop() workingHours?: string;
  @Prop({ default: 0 }) followersCount: number;
}
export const StylistSchema = SchemaFactory.createForClass(Stylist);