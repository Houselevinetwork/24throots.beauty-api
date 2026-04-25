import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './modules/auth/auth.module';
import { BookingsModule } from './modules/bookings/bookings.module';
import { ProfilesModule } from './modules/profiles/profiles.module';
import { ServicesModule } from './modules/services/services.module';
import { ProductsModule } from './modules/products/products.module';
import { LookbookModule } from './modules/lookbook/lookbook.module';
import { FeedModule } from './modules/feed/feed.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { StylistsModule } from './modules/stylists/stylists.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(process.env.MONGODB_URI),
    AuthModule,
    BookingsModule,
    ProfilesModule,
    ServicesModule,
    ProductsModule,
    LookbookModule,
    FeedModule,
    PaymentsModule,
    StylistsModule,
    AnalyticsModule,
  ],
})
export class AppModule {}