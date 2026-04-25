import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Booking, BookingDocument } from './schemas/bookings.schema';
import { InjectModel as InjectProfileModel } from '@nestjs/mongoose';
import { Profile, ProfileDocument } from '../profiles/schemas/profiles.schema';

@Injectable()
export class BookingsService {
  private readonly logger = new Logger(BookingsService.name);

  constructor(
    @InjectModel(Booking.name) private model: Model<BookingDocument>,
    @InjectModel(Profile.name) private profileModel: Model<ProfileDocument>,
  ) {}

  async findAll() { return this.model.find().sort({ createdAt: -1 }); }
  async findOne(id: string) { return this.model.findById(id); }
  async findByEmail(email: string) { return this.model.find({ clientEmail: email }).sort({ createdAt: -1 }); }
  async findByDate(date: string) { return this.model.find({ date, status: { $ne: 'cancelled' } }); }

  async create(data: any) {
    this.logger.log('New booking: ' + data.clientName + ' - ' + data.service);
    const booking = await this.model.create(data);
    // Send WhatsApp confirmation
    await this.sendWhatsAppConfirmation(booking);
    return booking;
  }

  private async sendWhatsAppConfirmation(booking: any) {
    try {
      const AT = require('africastalking');
      const apiKey  = process.env.AT_API_KEY;
      const username = process.env.AT_USERNAME;
      if (!apiKey || !username || apiKey === 'your_africastalking_api_key') {
        this.logger.warn('Africa\'s Talking not configured. Skipping WhatsApp confirmation.');
        return;
      }
      const client = AT({ apiKey, username });
      const sms = client.SMS;
      const msg = 'Hi ' + booking.clientName + '! Your booking at 24th Roots is confirmed.\n\nService: ' + booking.service + '\nDate: ' + booking.date + '\nTime: ' + booking.time + '\nStylist: ' + (booking.stylist || 'Any available') + '\n\nSee you soon! 24th Roots.Beauty';
      await sms.send({ to: ['+254' + booking.clientPhone.replace(/^0/, '')], message: msg, from: '24thRoots' });
      await this.model.findByIdAndUpdate(booking._id, { whatsappSent: true });
      this.logger.log('WhatsApp confirmation sent to: ' + booking.clientPhone);
    } catch (err: any) {
      this.logger.warn('WhatsApp send failed: ' + err.message);
    }
  }

  async updateStatus(id: string, status: string) {
    const booking = await this.model.findByIdAndUpdate(id, { status }, { new: true });
    // Award Roots points when booking completed
    if (status === 'completed' && booking) {
      const pointsToAward = Math.round((booking.priceFrom || 1000) / 100);
      await this.profileModel.findOneAndUpdate(
        { email: booking.clientEmail },
        { $inc: { rootsPoints: pointsToAward } },
      );
      // Auto upgrade membership tier
      const profile = await this.profileModel.findOne({ email: booking.clientEmail });
      if (profile) {
        let newTier = profile.membershipTier;
        if (profile.rootsPoints >= 1200) newTier = 'diamond';
        else if (profile.rootsPoints >= 500) newTier = 'gold';
        if (newTier !== profile.membershipTier) {
          await this.profileModel.findByIdAndUpdate(profile._id, { membershipTier: newTier });
          this.logger.log(profile.email + ' upgraded to ' + newTier);
        }
      }
      this.logger.log('Awarded ' + pointsToAward + ' Roots points to ' + booking.clientEmail);
    }
    return booking;
  }

  async update(id: string, data: any) { return this.model.findByIdAndUpdate(id, data, { new: true }); }
  async delete(id: string) { return this.model.findByIdAndDelete(id); }

  async getAvailableSlots(date: string) {
    const booked     = await this.findByDate(date);
    const bookedTimes = booked.map(b => b.time);
    const allSlots = ['9:00 AM','9:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM',
      '12:00 PM','12:30 PM','1:00 PM','1:30 PM','2:00 PM','2:30 PM',
      '3:00 PM','3:30 PM','4:00 PM','4:30 PM','5:00 PM','5:30 PM'];
    return allSlots.filter(s => !bookedTimes.includes(s));
  }
}