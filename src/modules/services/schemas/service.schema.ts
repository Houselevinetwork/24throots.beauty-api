import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
export type ServiceDocument = Service & Document;

@Schema({ timestamps: true })
export class Service {
  @Prop({ required: true }) name: string;
  @Prop({ required: true }) description: string;
  @Prop({ required: true }) priceFrom: number;
  @Prop() priceTo?: number;
  @Prop({ required: true }) category: string;
  @Prop({ default: 60 }) durationMinutes: number;
  @Prop({ default: 'her' }) gender: string;
  @Prop() imageUrl?: string;
  @Prop({ default: true }) available: boolean;
  @Prop({ default: false }) featured: boolean;
  @Prop({ default: 0 }) bookingCount: number;
}
export const ServiceSchema = SchemaFactory.createForClass(Service);