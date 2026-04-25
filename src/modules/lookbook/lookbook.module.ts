import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LookbookController } from './lookbook.controller';
import { LookbookService } from './lookbook.service';
import { LookbookItem, LookbookSchema } from './schemas/lookbook.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: LookbookItem.name, schema: LookbookSchema }]),
  ],
  controllers: [LookbookController],
  providers: [LookbookService],
  exports: [LookbookService],
})
export class LookbookModule {}