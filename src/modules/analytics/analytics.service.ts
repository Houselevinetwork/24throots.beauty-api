import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Booking, BookingDocument } from '../bookings/schemas/bookings.schema';
import { Profile, ProfileDocument } from '../profiles/schemas/profiles.schema';
import { Payment, PaymentDocument } from '../payments/schemas/payment.schema';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectModel(Booking.name) private bookingModel: Model<BookingDocument>,
    @InjectModel(Profile.name) private profileModel: Model<ProfileDocument>,
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
  ) {}

  async getDashboard() {
    const [totalBookings, totalClients, totalPayments, recentBookings] = await Promise.all([
      this.bookingModel.countDocuments(),
      this.profileModel.countDocuments(),
      this.paymentModel.find({ status: 'completed' }),
      this.bookingModel.find().sort({ createdAt: -1 }).limit(5),
    ]);

    const totalRevenue = totalPayments.reduce((sum, p) => sum + p.amount, 0);
    const herClients = await this.profileModel.countDocuments({ theme: 'her' });
    const himClients = await this.profileModel.countDocuments({ theme: 'him' });

    return {
      totalBookings, totalClients, totalRevenue,
      herClients, himClients,
      confirmedBookings: await this.bookingModel.countDocuments({ status: 'confirmed' }),
      completedBookings: await this.bookingModel.countDocuments({ status: 'completed' }),
      recentBookings,
    };
  }
}