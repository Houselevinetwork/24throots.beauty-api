import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Service, ServiceDocument } from './schemas/service.schema';

@Injectable()
export class ServicesService {
  private readonly logger = new Logger(ServicesService.name);

  constructor(@InjectModel(Service.name) private model: Model<ServiceDocument>) {}

  async findAll(gender?: string) {
    const q: any = { available: true };
    if (gender && gender !== 'all') q.$or = [{ gender }, { gender: 'all' }];
    return this.model.find(q).sort({ featured: -1, bookingCount: -1 });
  }

  async findOne(id: string) { return this.model.findById(id); }

  async create(data: any) {
    this.logger.log('Creating service: ' + data.name);
    return this.model.create(data);
  }

  async update(id: string, data: any) {
    return this.model.findByIdAndUpdate(id, data, { new: true });
  }

  async delete(id: string) { return this.model.findByIdAndDelete(id); }

  async seed() {
    const count = await this.model.countDocuments();
    if (count > 0) return { message: 'Already seeded' };
    const services = [
      { name: 'Hair Styling & Cut', description: 'Professional cuts and styling for all hair types', priceFrom: 800, category: 'Hair', durationMinutes: 60, gender: 'her', featured: true },
      { name: 'Hair Coloring', description: 'Expert coloring, highlights and balayage', priceFrom: 1200, category: 'Hair', durationMinutes: 90, gender: 'her' },
      { name: 'Facial Treatment', description: 'Deep cleansing, anti-aging and hydrating facials', priceFrom: 1000, category: 'Facial', durationMinutes: 45, gender: 'her', featured: true },
      { name: 'Bridal Package', description: 'Complete bridal makeover — hair, makeup and styling', priceFrom: 2500, category: 'Bridal', durationMinutes: 180, gender: 'her', featured: true },
      { name: 'Spa Treatment', description: 'Relaxing massages, body treatments and wellness', priceFrom: 3000, category: 'Spa', durationMinutes: 90, gender: 'all' },
      { name: 'Manicure & Pedicure', description: 'Professional nail care with premium products', priceFrom: 1200, category: 'Nails', durationMinutes: 60, gender: 'her' },
      { name: 'Braids & Locs', description: 'All braid styles and dreadlock services', priceFrom: 1500, category: 'Hair', durationMinutes: 120, gender: 'her' },
      { name: 'Haircut & Fade', description: 'Precision cuts and fades for men', priceFrom: 800, category: 'Barbering', durationMinutes: 30, gender: 'him', featured: true },
      { name: 'Beard Grooming', description: 'Beard trim, shape and treatment', priceFrom: 500, category: 'Barbering', durationMinutes: 20, gender: 'him' },
      { name: 'Skin Care for Men', description: 'Deep cleanse and moisturising facial for men', priceFrom: 1000, category: 'Facial', durationMinutes: 45, gender: 'him' },
    ];
    await this.model.insertMany(services);
    return { message: 'Services seeded', count: services.length };
  }
}