import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
export type PaymentDocument = Payment & Document;

@Schema({ timestamps: true })
export class Payment {
  @Prop({ required: true }) clientPhone: string;
  @Prop({ required: true }) clientName: string;
  @Prop({ required: true }) amount: number;
  @Prop({ required: true }) bookingId: string;
  @Prop() mpesaReceiptNumber?: string;
  @Prop({ default: 'pending' }) status: string;
  @Prop() paidAt?: Date;
}
export const PaymentSchema = SchemaFactory.createForClass(Payment);