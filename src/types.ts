export interface Agent {
  id: string;
  name: string;
  avatar: string;
  phone: string;
  email: string;
  rating: number;
  listingsCount: number;
  zalo: string;
  whatsapp: string;
}

export type PropertyType = 'sell' | 'rent';
export type PropertyCategory = 'chung_cu' | 'nha_pho' | 'dat_nen' | 'biet_thu' | 'shophouse';

export interface Listing {
  id: string;
  title: string;
  type: PropertyType;
  category: PropertyCategory;
  price: number; // In Billion VND (e.g., 3.5) or Million VND/month (e.g., 15)
  priceUnit: 'Billion' | 'Million/month';
  area: number; // m2
  bedrooms?: number;
  bathrooms?: number;
  frontage?: boolean; // house facing street
  streetWidth?: number; // meters
  legal: 'Sổ hồng' | 'Sổ đỏ' | 'Hợp đồng mua bán' | 'Chưa sổ';
  direction?: 'Đông' | 'Tây' | 'Nam' | 'Bắc' | 'Đông Nam' | 'Đông Bắc' | 'Tây Nam' | 'Tây Bắc';
  address: string;
  province: string;
  district: string;
  ward: string;
  image: string;
  gallery: string[];
  description: string;
  agent: Agent;
  isFeatured: boolean;
  isVip: boolean;
  views: number;
  createdDate: string;
  amenities: string[];
  full_link?: string;
  rawPrice?: string;
  rawArea?: string;
}

export interface BackendValuationResult {
  status: 'success' | 'warning' | 'error';
  khu_vuc?: string;
  dien_tich_m2?: number;
  don_gia_trung_binh_m2?: string;
  gia_dinh_gia_du_doan?: string;
  so_luong_tin_tham_khao?: number;
  message?: string;
}

export type LeadStatus = 'new' | 'contacted' | 'interested' | 'negotiation' | 'closed';

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  source: string;
  status: LeadStatus;
  interestCategory: string;
  budget: string;
  note: string;
  createdDate: string;
}

export interface NewsPost {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: 'Thị trường' | 'Đầu tư' | 'Pháp lý' | 'Kinh nghiệm';
  author: string;
  image: string;
  views: number;
  date: string;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  timestamp: string;
  isAi?: boolean;
}

export interface ValuationQuery {
  province: string;
  district: string;
  ward: string;
  address: string;
  category: PropertyCategory;
  type: PropertyType;
  area: number;
  streetWidth?: number; // m
  frontage?: boolean;
  floors?: number;
  bedrooms?: number;
  bathrooms?: number;
  legal: string;
  direction?: string;
}

export interface ValuationReport {
  estimatedPriceMin: number; // in Billion VND
  estimatedPriceMax: number; // in Billion VND
  recommendedPrice: number; // in Billion VND
  pricePerM2: number; // in Million VND / m2
  confidenceScore: number; // 0 to 100
  marketTrend: 'up' | 'stable' | 'down';
  liquidityRating: 'high' | 'medium' | 'low';
  factors: {
    name: string;
    impact: 'positive' | 'negative' | 'neutral';
    description: string;
  }[];
  comparativeListings: {
    address: string;
    area: number;
    price: number;
    similarity: string;
  }[];
  expertAdvice: string;
}

export interface CompletedTransaction {
  id: string;
  title: string;
  type: PropertyType;
  category: PropertyCategory;
  price: number; // in Billion VND (sell) or Million VND/month (rent)
  priceUnit: 'Billion' | 'Million/month';
  area: number; // m2
  address: string;
  province: string;
  district: string;
  ward: string;
  completedDate: string; // YYYY-MM-DD
  agentName: string;
  legal: 'Sổ hồng' | 'Sổ đỏ' | 'Hợp đồng mua bán' | 'Chưa sổ';
  notes?: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'guest' | 'user' | 'agent' | 'company' | 'admin';
  password?: string;
  companyName?: string;
  agentLicense?: string;
  phoneNumber?: string;
  joinedDate: string;
}

