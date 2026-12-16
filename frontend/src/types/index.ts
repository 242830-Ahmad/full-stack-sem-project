export type UserRole = 'user' | 'admin';
export type UserStatus = 'active' | 'suspended' | 'banned';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  phone?: string;
  location?: string;
  bio?: string;
  avatarUrl?: string;
  ratingAverage: number;
  ratingCount: number;
  createdAt?: string;
}

export interface PassportFieldDefinition {
  key: string;
  label: string;
  type: 'text' | 'select' | 'number';
  options?: string[];
  placeholder?: string;
  required?: boolean;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  passportFields: PassportFieldDefinition[];
}

export type ProductCondition = 'like_new' | 'good' | 'fair' | 'needs_repair';
export type ProductStatus = 'pending' | 'active' | 'sold' | 'rejected' | 'removed';

export interface Product {
  _id: string;
  title: string;
  description: string;
  price: number;
  category: Category | string;
  categorySlug: string;
  condition: ProductCondition;
  conditionPassport: Record<string, string>;
  images: string[];
  location: string;
  seller: User | string;
  status: ProductStatus;
  isFeatured: boolean;
  views: number;
  moderationNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OfferHistoryEntry {
  actor: 'buyer' | 'seller';
  action: 'created' | 'countered' | 'accepted' | 'rejected' | 'withdrawn';
  amount: number;
  note?: string;
  createdAt: string;
}

export type OfferStatus = 'pending' | 'accepted' | 'rejected' | 'countered' | 'withdrawn';

export interface Offer {
  _id: string;
  product: Product;
  buyer: User;
  seller: User;
  offeredPrice: number;
  counterPrice?: number;
  status: OfferStatus;
  message?: string;
  lastActionBy: 'buyer' | 'seller';
  history: OfferHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  _id: string;
  product: Product;
  participants: User[];
  lastMessage: string;
  lastMessageAt: string;
}

export interface ChatMessage {
  _id: string;
  conversation: string;
  sender: User;
  content: string;
  createdAt: string;
}

export interface Review {
  _id: string;
  seller: string;
  reviewer: User;
  product: Product;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Report {
  _id: string;
  reporter: User;
  targetType: 'product' | 'user';
  reportedProduct?: Product;
  reportedUser?: User;
  reason: string;
  description: string;
  status: 'open' | 'under_review' | 'resolved' | 'dismissed';
  adminNote?: string;
  createdAt: string;
}
