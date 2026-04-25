import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
export type PaymentDocument = Payment & Document;

@Schema({ timestamps: true })
export class Payment {
  @Prop({ required: true }) clientPhone: string;
  @Prop({ required: true }) clientName: string;
  @Prop({ required: true }) clientEmail: string;
  @Prop({ required: true }) amount: number;
  @Prop({ required: true }) bookingId: string;
  @Prop() pesapalOrderId?: string;
  @Prop() pesapalTrackingId?: string;
  @Prop({ default: 'pending' }) status: string;
  @Prop() paidAt?: Date;
  @Prop({ default: 'pesapal' }) gateway: string;
}
export const PaymentSchema = SchemaFactory.createForClass(Payment);