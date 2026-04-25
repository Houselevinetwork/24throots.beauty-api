import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly s: PaymentsService) {}
  @Get() findAll() { return this.s.findAll(); }
  @Get(':id') findOne(@Param('id') id: string) { return this.s.findOne(id); }

  @Post('initiate')
  initiate(@Body() body: any) {
    return this.s.initiatePayment(body.bookingId, body.amount, body.clientName, body.clientEmail, body.clientPhone);
  }

  @Post('ipn')
  ipn(@Body() body: any) {
    return this.s.handleIPN(body.OrderTrackingId, body.OrderMerchantReference);
  }

  @Get('ipn')
  ipnGet(@Query('OrderTrackingId') t: string, @Query('OrderMerchantReference') r: string) {
    return this.s.handleIPN(t, r);
  }
}