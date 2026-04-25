import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Profile, ProfileDocument } from './schemas/profiles.schema';

@Injectable()
export class ProfilesService {
  private readonly logger = new Logger(ProfilesService.name);

  constructor(@InjectModel(Profile.name) private model: Model<ProfileDocument>) {}

  async findAll() { return this.model.find().sort({ createdAt: -1 }); }
  async findOne(id: string) { return this.model.findById(id); }
  async findByEmail(email: string) { return this.model.findOne({ email }); }

  async create(data: any) {
    this.logger.log('Creating profile for: ' + data.email);
    const existing = await this.model.findOne({ email: data.email });
    if (existing) {
      return this.model.findByIdAndUpdate(existing._id, data, { new: true });
    }
    return this.model.create(data);
  }

  async update(id: string, data: any) {
    return this.model.findByIdAndUpdate(id, data, { new: true });
  }

  async remove(id: string) { return this.model.findByIdAndDelete(id); }

  async getHomeData(email: string) {
    const profile = await this.model.findOne({ email });
    return {
      profile,
      greeting: this.getGreeting(),
      stats: {
        rootsPoints: profile?.rootsPoints || 0,
        membershipTier: profile?.membershipTier || 'bronze',
        totalVisits: 0,
      },
      featuredLooks: [
        { id: '1', title: 'Bridal glow', category: 'Bridal makeup', priceFrom: 2500, gender: 'her', saves: 43 },
        { id: '2', title: 'Wedding locs', category: 'Dreadlocks', priceFrom: 1200, gender: 'her', saves: 28 },
        { id: '3', title: 'Fade & beard', category: 'Barbering', priceFrom: 800, gender: 'him', saves: 61 },
        { id: '4', title: 'Gel nail art', category: 'Nails', priceFrom: 1200, gender: 'her', saves: 35 },
      ],
      quickServices: [
        { id: '1', name: 'Hair styling', priceFrom: 800, duration: 60, gender: 'her', icon: 'scissors' },
        { id: '2', name: 'Facial', priceFrom: 1000, duration: 45, gender: 'her', icon: 'sparkles' },
        { id: '3', name: 'Manicure', priceFrom: 1200, duration: 60, gender: 'her', icon: 'hand' },
        { id: '4', name: 'Haircut', priceFrom: 800, duration: 30, gender: 'him', icon: 'scissors' },
        { id: '5', name: 'Beard trim', priceFrom: 500, duration: 20, gender: 'him', icon: 'star' },
        { id: '6', name: 'Spa', priceFrom: 3000, duration: 90, gender: 'all', icon: 'flower' },
      ],
    };
  }

  private getGreeting(): string {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  }
}