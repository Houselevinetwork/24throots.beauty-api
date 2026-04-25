import { Injectable, BadRequestException, UnauthorizedException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import { Otp, OtpDocument } from './schemas/otp.schema';
import { Consent, ConsentDocument } from './schemas/consent.schema';
import { Profile, ProfileDocument } from '../profiles/schemas/profiles.schema';
import { MailService } from './mail.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectModel(Otp.name)     private otpModel:     Model<OtpDocument>,
    @InjectModel(Consent.name) private consentModel: Model<ConsentDocument>,
    @InjectModel(Profile.name) private profileModel: Model<ProfileDocument>,
    private mailService: MailService,
    private jwtService:  JwtService,
  ) {}

  private generate4Digit(): string {
    return Math.floor(1000 + Math.random() * 9000).toString();
  }
  private generateToken(): string {
    return require('crypto').randomBytes(32).toString('hex');
  }

  // Smart check — single email field, auto routes
  async checkAndRoute(email: string) {
    if (!email || !email.includes('@')) throw new BadRequestException('Invalid email');
    this.logger.log('Smart email check: ' + email);
    const existing = await this.profileModel.findOne({ email });

    if (existing) {
      // Existing user — send 4-digit OTP
      const code = this.generate4Digit();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
      await this.otpModel.deleteMany({ email, type: 'signin' });
      await this.otpModel.create({ email, code, type: 'signin', expiresAt });
      await this.mailService.sendSigninOtp(email, code);
      this.logger.log('OTP sent to existing user: ' + email);
      return { action: 'signin', message: 'Sign-in code sent to ' + email };
    } else {
      // New user — send verification link
      const token = this.generateToken();
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
      await this.otpModel.deleteMany({ email, type: 'verify' });
      await this.otpModel.create({ email, code: token, type: 'verify', expiresAt });
      await this.mailService.sendVerificationLink(email, token);
      this.logger.log('Verification link sent to new user: ' + email);
      return { action: 'signup', message: 'Verification link sent to ' + email };
    }
  }

  async initiateSignup(email: string) {
    const existing = await this.profileModel.findOne({ email });
    if (existing) return { exists: true, message: 'Email already registered. Please sign in.' };
    const token = this.generateToken();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await this.otpModel.deleteMany({ email, type: 'verify' });
    await this.otpModel.create({ email, code: token, type: 'verify', expiresAt });
    await this.mailService.sendVerificationLink(email, token);
    return { exists: false, message: 'Verification link sent to ' + email };
  }

  async verifySignupToken(token: string, email: string) {
    this.logger.log('Verifying signup token for: ' + email);
    const otp = await this.otpModel.findOne({ email, code: token, type: 'verify', used: false });
    if (!otp) throw new BadRequestException('Invalid or expired verification link');
    if (new Date() > otp.expiresAt) throw new BadRequestException('Verification link has expired');
    await this.otpModel.findByIdAndUpdate(otp._id, { used: true });

    const existing = await this.profileModel.findOne({ email });
    if (!existing) {
      await this.profileModel.create({
        email,
        name: email.split('@')[0],
        phone: '',
        theme: 'her',
        rootsPoints: 0,
        membershipTier: 'bronze',
        emailVerified: true,
      });
      this.logger.log('Profile created for: ' + email);
    }

    const jwtToken = this.jwtService.sign({ email, type: 'signup' });
    return { token: jwtToken, email, verified: true, isNew: !existing };
  }

  async initiateSignin(email: string) {
    const existing = await this.profileModel.findOne({ email });
    if (!existing) return { exists: false, message: 'No account found. Please sign up.' };
    const code = this.generate4Digit();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await this.otpModel.deleteMany({ email, type: 'signin' });
    await this.otpModel.create({ email, code, type: 'signin', expiresAt });
    await this.mailService.sendSigninOtp(email, code);
    return { exists: true, message: '4-digit code sent to ' + email };
  }

  async verifySigninOtp(email: string, code: string) {
    const otp = await this.otpModel.findOne({ email, code, type: 'signin', used: false });
    if (!otp) throw new BadRequestException('Invalid or expired code');
    if (new Date() > otp.expiresAt) throw new BadRequestException('Code has expired');
    await this.otpModel.findByIdAndUpdate(otp._id, { used: true });
    const token = this.jwtService.sign({ email, type: 'auth' });
    this.logger.log('Signin verified for: ' + email);
    return { token, email, verified: true };
  }

  async saveConsent(email: string, ipAddress?: string) {
    const consentText = 'I consent to 24th Roots collecting and processing my personal data in accordance with the Kenya Data Protection Act 2019.';
    await this.consentModel.create({ email, consentText, agreedAt: new Date(), ipAddress, dpa2019: true });
    await this.profileModel.findOneAndUpdate({ email }, { dpaConsent: true, dpaConsentDate: new Date() });
    return { consented: true };
  }

  async adminLogin(password: string) {
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin24throots2026';
    if (password !== adminPassword) throw new UnauthorizedException('Invalid admin password');
    const token = this.jwtService.sign({ role: 'admin', type: 'admin' }, { expiresIn: '24h' });
    this.logger.log('Admin login successful');
    return { token, role: 'admin' };
  }
}