import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
export type ConsentDocument = Consent & Document;

@Schema({ timestamps: true })
export class Consent {
  @Prop({ required: true }) email: string;
  @Prop({ required: true }) consentText: string;
  @Prop({ required: true }) agreedAt: Date;
  @Prop() ipAddress?: string;
  @Prop({ default: true }) dpa2019: boolean;
}
export const ConsentSchema = SchemaFactory.createForClass(Consent);