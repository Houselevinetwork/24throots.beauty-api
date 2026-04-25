import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from './schemas/product.schema';

@Injectable()
export class ProductsService {
  constructor(@InjectModel(Product.name) private model: Model<ProductDocument>) {}
  async findAll(gender?: string, category?: string) {
    const q: any = { inStock: true };
    if (gender && gender !== 'all') q.$or = [{ gender }, { gender: 'all' }];
    if (category) q.category = category;
    return this.model.find(q).sort({ featured: -1, salesCount: -1 });
  }
  async findOne(id: string) { return this.model.findById(id); }
  async create(data: any) { return this.model.create(data); }
  async update(id: string, data: any) { return this.model.findByIdAndUpdate(id, data, { new: true }); }
  async delete(id: string) { return this.model.findByIdAndDelete(id); }
}