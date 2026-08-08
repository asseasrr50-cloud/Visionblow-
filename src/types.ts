export type UserRole = 'free' | 'premium' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  subscriptionEnd?: string;
  createdAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  icon: string; // Lucide icon name or emoji
  order: number;
  description?: string;
}

export interface PromptItem {
  id: string;
  title: string;
  prompt: string; // MUST be in English
  mediaUrl: string;
  mediaType: 'image' | 'video';
  categoryId: string;
  isPremium: boolean;
  createdAt: string;
  copiesCount: number;
  tags: string[];
}

export interface PricingPlan {
  id: string;
  name: string;
  price: string;
  period: string;
  features: string[];
  isPopular?: boolean;
  telegramUrl: string;
}

export interface SiteSettings {
  telegramAdminUrl: string;
  siteName: string;
  contactEmail: string;
  allowPublicRegistrations: boolean;
}

export interface AppState {
  prompts: PromptItem[];
  categories: Category[];
  pricingPlans: PricingPlan[];
  settings: SiteSettings;
  users: User[];
}
