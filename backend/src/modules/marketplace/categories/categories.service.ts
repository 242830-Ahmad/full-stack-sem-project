import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Category, CategoryDocument, PassportFieldDefinition } from './schemas/category.schema.js';

const DEFAULT_CATEGORIES: Array<{
  name: string;
  slug: string;
  description: string;
  icon: string;
  passportFields: PassportFieldDefinition[];
}> = [
  {
    name: 'Electronics',
    slug: 'electronics',
    description: 'Phones, laptops, cameras, audio gear, and accessories.',
    icon: 'Laptop',
    passportFields: [
      { key: 'workingCondition', label: 'Working Condition', type: 'select', options: ['Fully Functional', 'Minor Issues', 'For Parts'], required: true },
      { key: 'batteryHealth', label: 'Battery Health', type: 'text', placeholder: 'e.g. 88% or N/A' },
      { key: 'screenCondition', label: 'Screen Condition', type: 'select', options: ['Flawless', 'Micro-scratches', 'Cracked', 'N/A'] },
      { key: 'accessoriesIncluded', label: 'Accessories Included', type: 'text', placeholder: 'e.g. Original box, charger' },
      { key: 'repairHistory', label: 'Repair History', type: 'text', placeholder: 'e.g. Never repaired / Screen replaced' },
      { key: 'physicalDamage', label: 'Physical Damage', type: 'text', placeholder: 'e.g. Light wear on edges, none' },
    ],
  },
  {
    name: 'Vehicles',
    slug: 'vehicles',
    description: 'Cars, motorcycles, scooters, and bicycles.',
    icon: 'Car',
    passportFields: [
      { key: 'mileage', label: 'Mileage (km)', type: 'text', placeholder: 'e.g. 42,000 km', required: true },
      { key: 'engineCondition', label: 'Engine / Mechanical Condition', type: 'select', options: ['Smooth / No Issues', 'Minor Tune-up Needed', 'Needs Work'], required: true },
      { key: 'registrationStatus', label: 'Registration Status', type: 'select', options: ['Valid & Clear', 'Expired', 'Unregistered'] },
      { key: 'accidentHistory', label: 'Accident History', type: 'select', options: ['No Accidents', 'Minor Fender-Bender', 'Major Repair History'] },
      { key: 'maintenanceInfo', label: 'Maintenance Information', type: 'text', placeholder: 'e.g. Serviced every 5,000 km' },
    ],
  },
  {
    name: 'Furniture',
    slug: 'furniture',
    description: 'Sofas, desks, chairs, tables, and storage.',
    icon: 'Armchair',
    passportFields: [
      { key: 'material', label: 'Primary Material', type: 'text', placeholder: 'e.g. Solid Oak, Linen', required: true },
      { key: 'physicalCondition', label: 'Physical Condition', type: 'select', options: ['Like New', 'Gently Used', 'Visible Wear'], required: true },
      { key: 'scratchesOrDamage', label: 'Scratches or Damage', type: 'text', placeholder: 'e.g. Minor scuff on left leg' },
      { key: 'age', label: 'Approximate Age', type: 'text', placeholder: 'e.g. 2 years' },
      { key: 'structuralCondition', label: 'Structural Condition', type: 'select', options: ['Rock Solid', 'Slightly Loose Joint', 'Needs Reinforcement'] },
    ],
  },
  {
    name: 'Clothing',
    slug: 'clothing',
    description: 'Apparel, footwear, jackets, bags, and vintage fashion.',
    icon: 'Shirt',
    passportFields: [
      { key: 'size', label: 'Size', type: 'text', placeholder: 'e.g. M, EU 42, 32x30', required: true },
      { key: 'fabric', label: 'Fabric / Material', type: 'text', placeholder: 'e.g. 100% Cotton, Leather' },
      { key: 'wearCondition', label: 'Wear Condition', type: 'select', options: ['Unworn / Tags', 'Worn a Few Times', 'Regularly Worn'], required: true },
      { key: 'stainsOrDefects', label: 'Stains or Defects', type: 'text', placeholder: 'e.g. None, small pinhole near hem' },
    ],
  },
  {
    name: 'Books & Media',
    slug: 'books-media',
    description: 'Textbooks, novels, vinyl records, and board games.',
    icon: 'BookOpen',
    passportFields: [
      { key: 'editionOrFormat', label: 'Edition / Format', type: 'text', placeholder: 'e.g. Hardcover, 4th Edition' },
      { key: 'pageOrDiscCondition', label: 'Pages / Disc Condition', type: 'select', options: ['Clean / Unmarked', 'Light Highlighting', 'Heavy Notes / Wear'], required: true },
      { key: 'completeness', label: 'Completeness', type: 'text', placeholder: 'e.g. All pages/inserts intact' },
    ],
  },
  {
    name: 'Home Appliances',
    slug: 'home-appliances',
    description: 'Coffee makers, microwaves, air purifiers, and vacuums.',
    icon: 'Plug',
    passportFields: [
      { key: 'workingCondition', label: 'Working Condition', type: 'select', options: ['Works Perfectly', 'Minor Quirks', 'Needs Repair'], required: true },
      { key: 'age', label: 'Approximate Age', type: 'text', placeholder: 'e.g. 18 months' },
      { key: 'accessoriesIncluded', label: 'Parts & Accessories', type: 'text', placeholder: 'e.g. Manual, spare filter' },
      { key: 'physicalWear', label: 'Cosmetic Wear', type: 'text', placeholder: 'e.g. Clean, light countertop marks' },
    ],
  },
  {
    name: 'Sports & Outdoors',
    slug: 'sports-outdoors',
    description: 'Fitness equipment, camping gear, rackets, and bikes.',
    icon: 'Dumbbell',
    passportFields: [
      { key: 'functionalState', label: 'Functional State', type: 'select', options: ['Ready to Use', 'Needs Minor Adjustment', 'Parts Only'], required: true },
      { key: 'usageHistory', label: 'Usage History', type: 'text', placeholder: 'e.g. Used one summer season' },
      { key: 'wearAndTear', label: 'Wear & Tear', type: 'text', placeholder: 'e.g. Grip tape replaced recently' },
    ],
  },
];

@Injectable()
export class CategoriesService implements OnModuleInit {
  constructor(
    @InjectModel(Category.name)
    private readonly categoryModel: Model<CategoryDocument>,
  ) {}

  async onModuleInit() {
    await this.seedDefaults();
  }

  async seedDefaults() {
    const count = await this.categoryModel.countDocuments().exec();
    if (count === 0) {
      await this.categoryModel.insertMany(DEFAULT_CATEGORIES);
    }
  }

  async findAll() {
    return this.categoryModel.find().sort({ name: 1 }).exec();
  }

  async findBySlug(slug: string) {
    const category = await this.categoryModel
      .findOne({ slug: slug.toLowerCase().trim() })
      .exec();
    if (!category) {
      throw new NotFoundException(`Category "${slug}" not found`);
    }
    return category;
  }

  async findById(id: string) {
    const category = await this.categoryModel.findById(id).exec();
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    return category;
  }
}
