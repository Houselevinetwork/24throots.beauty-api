import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
export type LookbookDocument = LookbookItem & Document;

@Schema({ timestamps: true })
export class LookbookItem {
  @Prop({ required: true }) title: string;
  @Prop({ required: true }) category: string;
  @Prop({ required: true }) stylist: string;
  @Prop({ required: true }) service: string;
  @Prop({ required: true }) priceFrom: number;
  @Prop({ default: 'her' }) gender: string;
  @Prop() imageUrl?: string;
  @Prop() r2Key?: string;
  @Prop({ default: 0 }) saves: number;
  @Prop({ default: 5.0 }) rating: number;
  @Prop({ default: 60 }) durationMinutes: number;
  @Prop({ type: Object, default: [] }) productsUsed: any[];
  @Prop({ default: true }) published: boolean;
  @Prop() supabaseId?: string;
}
export const LookbookSchema = SchemaFactory.createForClass(LookbookItem);