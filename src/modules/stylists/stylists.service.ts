import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Stylist, StylistDocument } from './schemas/stylist.schema';

@Injectable()
export class StylistsService {
  private readonly logger = new Logger(StylistsService.name);
  constructor(@InjectModel(Stylist.name) private model: Model<StylistDocument>) {}

  async findAll() { return this.model.find({ available: true }); }
  async findOne(id: string) { return this.model.findById(id); }
  async create(data: any) { return this.model.create(data); }
  async update(id: string, data: any) { return this.model.findByIdAndUpdate(id, data, { new: true }); }
  async delete(id: string) { return this.model.findByIdAndDelete(id); }

  async seed() {
    const count = await this.model.countDocuments();
    if (count > 0) return { message: 'Already seeded' };
    await this.model.insertMany([
      { name: 'Amina Mwangi', role: 'Lead Makeup Artist', bio: 'Specialist in bridal and editorial makeup', specialties: ['Bridal Makeup','Editorial','Lashes'], rating: 5.0, yearsExperience: 5, available: true, availableDays: ['Mon','Tue','Wed','Thu','Fri','Sat'] },
      { name: 'Joyce Kamau', role: 'Hair Specialist', bio: 'Expert in locs, braids and natural hair', specialties: ['Dreadlocks','Braids','Natural Hair'], rating: 4.9, yearsExperience: 7, available: true, availableDays: ['Mon','Tue','Wed','Thu','Fri','Sat'] },
      { name: 'Fatuma Wanjiku', role: 'Nail Technician', bio: 'Creative nail designs and gel art', specialties: ['Gel Nails','Nail Art','Manicure'], rating: 5.0, yearsExperience: 3, available: true, availableDays: ['Tue','Wed','Thu','Fri','Sat'] },
      { name: 'Brian Otieno', role: 'Master Barber', bio: 'Precision cuts, fades and beard grooming', specialties: ['Fades','Beard Grooming','Skin Fade'], rating: 4.9, yearsExperience: 6, available: true, availableDays: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'] },
    ]);
    return { message: 'Stylists seeded' };
  }
}