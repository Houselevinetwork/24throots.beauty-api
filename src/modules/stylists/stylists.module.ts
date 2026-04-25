import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { StylistsController } from './stylists.controller';
import { StylistsService } from './stylists.service';
import { Stylist, StylistSchema } from './schemas/stylist.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: Stylist.name, schema: StylistSchema }])],
  controllers: [StylistsController],
  providers: [StylistsService],
  exports: [StylistsService],
})
export class StylistsModule {}