import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
export type BookingDocument = Booking & Document;

@Schema({ timestamps: true })
export class Booking {
  @Prop({ required: true }) clientName: string;
  @Prop({ required: true }) clientPhone: string;
  @Prop() clientEmail?: string;
  @Prop({ required: true }) service: string;
  @Prop({ required: true }) date: string;
  @Prop({ required: true }) time: string;
  @Prop() stylist?: string;
  @Prop() notes?: string;
  @Prop({ default: 'pending' }) status: string;
  @Prop({ default: 0 }) depositPaid: number;
  @Prop() mpesaReceiptNumber?: string;
  @Prop({ default: 'her' }) gender: string;
}
export const BookingSchema = SchemaFactory.createForClass(Booking);