import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
export type ProfileDocument = Profile & Document;

@Schema({ timestamps: true })
export class Profile {
  @Prop({ required: true }) email: string;
  @Prop({ default: '' }) name: string;
  @Prop({ default: '' }) phone: string;
  @Prop({ default: 'her' }) theme: string;
  @Prop() hairType?: string;
  @Prop() skinTone?: string;
  @Prop() preferredStylist?: string;
  @Prop({ default: 0 }) rootsPoints: number;
  @Prop({ default: 'bronze' }) membershipTier: string;
  @Prop({ default: false }) emailVerified: boolean;
  @Prop({ default: false }) dpaConsent: boolean;
  @Prop() dpaConsentDate?: Date;
  @Prop() dateOfBirth?: string;
  @Prop([String]) allergies?: string[];
  @Prop() beautyNotes?: string;
}
export const ProfileSchema = SchemaFactory.createForClass(Profile);