import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { MailService } from './mail.service';
import { Otp, OtpSchema } from './schemas/otp.schema';
import { Consent, ConsentSchema } from './schemas/consent.schema';
import { Profile, ProfileSchema } from '../profiles/schemas/profiles.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Otp.name, schema: OtpSchema },
      { name: Consent.name, schema: ConsentSchema },
      { name: Profile.name, schema: ProfileSchema },
    ]),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'change-this-secret',
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, MailService],
  exports: [AuthService],
})
export class AuthModule {}