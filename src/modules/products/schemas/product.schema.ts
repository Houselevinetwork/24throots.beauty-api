import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
export type ProductDocument = Product & Document;

@Schema({ timestamps: true })
export class Product {
  @Prop({ required: true }) name: string;
  @Prop({ required: true }) description: string;
  @Prop({ required: true }) price: number;
  @Prop() comparePrice?: number;
  @Prop({ required: true }) category: string;
  @Prop() imageUrl?: string;
  @Prop() r2Key?: string;
  @Prop({ default: true }) inStock: boolean;
  @Prop({ default: 0 }) stockCount: number;
  @Prop({ default: 'all' }) gender: string;
  @Prop({ default: false }) featured: boolean;
  @Prop({ default: 0 }) salesCount: number;
  @Prop([String]) tags: string[];
  @Prop() brand?: string;
}
export const ProductSchema = SchemaFactory.createForClass(Product);