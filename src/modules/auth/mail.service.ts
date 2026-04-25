import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  private transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: parseInt(process.env.MAIL_PORT || '587'),
    secure: process.env.MAIL_SECURE === 'true',
    family: 4,
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASSWORD,
    },
  } as any);

  async sendVerificationLink(email: string, token: string) {
    const baseUrl = process.env.AUTH_BASE_URL || 'http://localhost:6200';
    const link = baseUrl + '/auth/verify?token=' + token + '&email=' + encodeURIComponent(email);
    this.logger.log('Sending verification link to: ' + email);

    const html = '<div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:40px 24px">'
      + '<div style="text-align:center;margin-bottom:32px">'
      + '<h1 style="font-family:Georgia,serif;color:#8B1A3A;font-size:28px;margin:0">24th Roots</h1>'
      + '<p style="color:#6B7280;font-size:14px;margin-top:4px">Premium Beauty Experience — Narok, Kenya</p>'
      + '</div>'
      + '<div style="background:#FBEAF0;border-radius:16px;padding:32px;text-align:center">'
      + '<p style="color:#4B1528;font-size:16px;margin-bottom:24px">Welcome! Click the button below to verify your account and finish signing up.</p>'
      + '<a href="' + link + '" style="display:inline-block;background:#8B1A3A;color:white;text-decoration:none;padding:14px 32px;border-radius:12px;font-size:16px;font-weight:600">Finish signing up</a>'
      + '<p style="color:#993556;font-size:12px;margin-top:20px">This link expires in 24 hours.</p>'
      + '</div>'
      + '<p style="color:#9CA3AF;font-size:12px;text-align:center;margin-top:24px">If you did not create a 24th Roots account, please ignore this email.</p>'
      + '</div>';

    await this.transporter.sendMail({
      from: '"' + (process.env.MAIL_FROM_NAME || '24th Roots') + '" <' + process.env.MAIL_FROM + '>',
      to: email,
      subject: 'Finish signing up to 24th Roots',
      html,
    });
  }

  async sendSigninOtp(email: string, code: string) {
    this.logger.log('Sending 4-digit OTP to: ' + email);

    const html = '<div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:40px 24px">'
      + '<div style="text-align:center;margin-bottom:32px">'
      + '<h1 style="font-family:Georgia,serif;color:#8B1A3A;font-size:28px;margin:0">24th Roots</h1>'
      + '</div>'
      + '<div style="background:#FBEAF0;border-radius:16px;padding:32px;text-align:center">'
      + '<p style="color:#4B1528;font-size:16px;margin-bottom:24px">Your sign-in code is:</p>'
      + '<div style="background:white;border-radius:12px;padding:20px;display:inline-block">'
      + '<span style="font-family:monospace;font-size:48px;font-weight:700;color:#8B1A3A;letter-spacing:12px">' + code + '</span>'
      + '</div>'
      + '<p style="color:#993556;font-size:13px;margin-top:16px">This code expires in 10 minutes.</p>'
      + '</div>'
      + '<p style="color:#9CA3AF;font-size:12px;text-align:center;margin-top:24px">If you did not request this, please ignore this email.</p>'
      + '</div>';

    await this.transporter.sendMail({
      from: '"' + (process.env.MAIL_FROM_NAME || '24th Roots') + '" <' + process.env.MAIL_FROM + '>',
      to: email,
      subject: 'Your 24th Roots sign-in code',
      html,
    });
  }
}