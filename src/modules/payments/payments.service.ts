import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import axios from 'axios';
import { Payment, PaymentDocument } from './schemas/payment.schema';
import { Booking, BookingDocument } from '../bookings/schemas/bookings.schema';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
    @InjectModel(Booking.name) private bookingModel: Model<BookingDocument>,
  ) {}

  private async getPesapalToken() {
    const res = await axios.post(
      process.env.PESAPAL_BASE_URL + '/api/Auth/RequestToken',
      { consumer_key: process.env.PESAPAL_CONSUMER_KEY, consumer_secret: process.env.PESAPAL_CONSUMER_SECRET },
      { headers: { Accept: 'application/json', 'Content-Type': 'application/json' } }
    );
    return res.data.token;
  }

  async initiatePayment(bookingId: string, amount: number, clientName: string, clientEmail: string, clientPhone: string) {
    this.logger.log('Initiating PesaPal payment for booking: ' + bookingId);

    const token = await this.getPesapalToken();

    const orderData = {
      id: bookingId,
      currency: 'KES',
      amount,
      description: '24th Roots booking deposit',
      callback_url: process.env.PESAPAL_REDIRECT_URL + '?bookingId=' + bookingId,
      notification_id: await this.registerIPN(token),
      billing_address: {
        email_address: clientEmail,
        phone_number: clientPhone,
        first_name: clientName.split(' ')[0],
        last_name: clientName.split(' ').slice(1).join(' ') || '',
      },
    };

    const res = await axios.post(
      process.env.PESAPAL_BASE_URL + '/api/Transactions/SubmitOrderRequest',
      orderData,
      { headers: { Authorization: 'Bearer ' + token, Accept: 'application/json', 'Content-Type': 'application/json' } }
    );

    await this.paymentModel.create({
      clientName, clientEmail, clientPhone, amount, bookingId,
      pesapalOrderId: res.data.order_tracking_id,
      status: 'pending',
    });

    this.logger.log('PesaPal payment initiated: ' + res.data.redirect_url);
    return { redirectUrl: res.data.redirect_url, trackingId: res.data.order_tracking_id };
  }

  async registerIPN(token: string) {
    const res = await axios.post(
      process.env.PESAPAL_BASE_URL + '/api/URLSetup/RegisterIPN',
      { url: process.env.PESAPAL_IPN_URL, ipn_notification_type: 'POST' },
      { headers: { Authorization: 'Bearer ' + token, Accept: 'application/json', 'Content-Type': 'application/json' } }
    );
    return res.data.ipn_id;
  }

  async handleIPN(trackingId: string, orderMerchantReference: string) {
    this.logger.log('IPN received for: ' + trackingId);
    const token = await this.getPesapalToken();
    const res = await axios.get(
      process.env.PESAPAL_BASE_URL + '/api/Transactions/GetTransactionStatus?orderTrackingId=' + trackingId,
      { headers: { Authorization: 'Bearer ' + token } }
    );
    const status = res.data.payment_status_description;
    if (status === 'Completed') {
      await this.paymentModel.findOneAndUpdate(
        { pesapalOrderId: trackingId },
        { status: 'completed', paidAt: new Date(), pesapalTrackingId: trackingId }
      );
      await this.bookingModel.findByIdAndUpdate(orderMerchantReference, { status: 'confirmed', depositPaid: res.data.amount });
      this.logger.log('Payment completed for booking: ' + orderMerchantReference);
    }
    return { status };
  }

  async findAll() { return this.paymentModel.find().sort({ createdAt: -1 }); }
  async findOne(id: string) { return this.paymentModel.findById(id); }
}