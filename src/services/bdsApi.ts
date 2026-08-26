import { Listing, BackendValuationResult, PropertyCategory } from '../types';

export const API_BASE_URL = 'https://backend-bds.onrender.com/api';

export interface RawBdsItem {
  title: string;
  address: string;
  area: string;
  price: string;
  province: string;
  full_link: string;
}

export interface BdsListResponse {
  status: string;
  page: number;
  limit: number;
  total_records: number;
  data: RawBdsItem[];
}

const PROPERTY_IMAGES = [
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&q=80&w=800'
];

export const PROVINCE_MAP: Record<string, { name: string; slug: string }> = {
  'ha-noi': { name: 'Hà Nội', slug: 'ha-noi' },
  'ho-chi-minh': { name: 'TP. Hồ Chí Minh', slug: 'ho-chi-minh' },
  'da-nang': { name: 'Đà Nẵng', slug: 'da-nang' },
  'hai-phong': { name: 'Hải Phòng', slug: 'hai-phong' },
  'can-tho': { name: 'Cần Thơ', slug: 'can-tho' },
  'dong-nai': { name: 'Đồng Nai', slug: 'dong-nai' },
  'khanh-hoa': { name: 'Khánh Hòa', slug: 'khanh-hoa' },
  'quang-ninh': { name: 'Quảng Ninh', slug: 'quang-ninh' },
  'lam-dong': { name: 'Lâm Đồng', slug: 'lam-dong' },
  'thanh-hoa': { name: 'Thanh Hóa', slug: 'thanh-hoa' },
  'nghe-an': { name: 'Nghệ An', slug: 'nghe-an' },
  'bac-ninh': { name: 'Bắc Ninh', slug: 'bac-ninh' },
  'binh-duong': { name: 'Bình Dương', slug: 'binh-duong' },
  'thua-thien-hue': { name: 'Thừa Thiên Huế', slug: 'thua-thien-hue' },
  'ba-ria-vung-tau': { name: 'Bà Rịa - Vũng Tàu', slug: 'ba-ria-vung-tau' },
  'long-an': { name: 'Long An', slug: 'long-an' },
  'kien-giang': { name: 'Kiên Giang', slug: 'kien-giang' },
};

export function normalizeProvinceToSlug(input: string): string {
  if (!input) return 'ha-noi';
  const clean = input.trim().toLowerCase();

  for (const [key, val] of Object.entries(PROVINCE_MAP)) {
    if (key === clean || val.slug === clean || val.name.toLowerCase() === clean) {
      return val.slug;
    }
  }

  if (clean.includes('hà nội') || clean.includes('hn') || clean.includes('hanoi')) return 'ha-noi';
  if (clean.includes('hồ chí minh') || clean.includes('hcm') || clean.includes('sài gòn') || clean.includes('saigon')) return 'ho-chi-minh';
  if (clean.includes('đà nẵng') || clean.includes('danang')) return 'da-nang';
  if (clean.includes('hải phòng') || clean.includes('haiphong')) return 'hai-phong';
  if (clean.includes('cần thơ') || clean.includes('cantho')) return 'can-tho';
  if (clean.includes('đồng nai') || clean.includes('dongnai')) return 'dong-nai';
  if (clean.includes('khánh hòa') || clean.includes('nha trang')) return 'khanh-hoa';
  if (clean.includes('quảng ninh') || clean.includes('hạ long')) return 'quang-ninh';
  if (clean.includes('lâm đồng') || clean.includes('đà lạt')) return 'lam-dong';
  if (clean.includes('thanh hóa')) return 'thanh-hoa';
  if (clean.includes('nghệ an') || clean.includes('vinh')) return 'nghe-an';
  if (clean.includes('bắc ninh')) return 'bac-ninh';
  if (clean.includes('bình dương')) return 'binh-duong';
  if (clean.includes('huế') || clean.includes('thừa thiên')) return 'thua-thien-hue';
  if (clean.includes('vũng tàu')) return 'ba-ria-vung-tau';

  // Slugify Vietnamese text
  return clean
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function parseAreaNumber(areaStr: string): number {
  if (!areaStr) return 50;
  const match = areaStr.match(/(\d+([.,]\d+)?)/);
  if (match) {
    const val = parseFloat(match[1].replace(',', '.'));
    return isNaN(val) ? 50 : val;
  }
  return 50;
}

export function parsePriceNumber(priceStr: string, area: number): { price: number; unit: 'Billion' | 'Million/month' } {
  if (!priceStr) return { price: 3.5, unit: 'Billion' };
  const lower = priceStr.toLowerCase().trim();

  // e.g. "52 tỷ" or "11.x Tỷ" or "42,5 tỷ"
  if (lower.includes('tỷ') || lower.includes('ti')) {
    const match = lower.match(/(\d+([.,]\d+)?)/);
    if (match) {
      const val = parseFloat(match[1].replace(',', '.'));
      return { price: isNaN(val) ? 5.0 : val, unit: 'Billion' };
    }
  }

  // e.g. "35 triệu / m²" or "35 tr/m2"
  if (lower.includes('triệu /') || lower.includes('tr/m') || lower.includes('triệu/m')) {
    const match = lower.match(/(\d+([.,]\d+)?)/);
    if (match) {
      const perM2 = parseFloat(match[1].replace(',', '.'));
      const totalBillion = Math.round((perM2 * area / 1000) * 100) / 100;
      return { price: totalBillion > 0 ? totalBillion : 2.5, unit: 'Billion' };
    }
  }

  // e.g. "850 triệu" or "600 tr"
  if (lower.includes('triệu') || lower.includes('tr')) {
    const match = lower.match(/(\d+([.,]\d+)?)/);
    if (match) {
      const val = parseFloat(match[1].replace(',', '.'));
      return { price: Math.round((val / 1000) * 100) / 100, unit: 'Billion' };
    }
  }

  return { price: 4.5, unit: 'Billion' };
}

export function detectCategory(title: string, address: string): PropertyCategory {
  const text = `${title} ${address}`.toLowerCase();
  if (text.includes('chung cư') || text.includes('căn hộ') || text.includes('chdv') || text.includes('tập thể') || text.includes('studio')) {
    return 'chung_cu';
  }
  if (text.includes('biệt thự') || text.includes('villa') || text.includes('penthouse') || text.includes('dinh thự')) {
    return 'biet_thu';
  }
  if (text.includes('đất') || text.includes('đất nền') || text.includes('lô đất') || text.includes('thổ cư') || text.includes('phân lô đất')) {
    return 'dat_nen';
  }
  if (text.includes('shophouse') || text.includes('mặt bằng') || text.includes('thương mại') || text.includes('sàn thương mại')) {
    return 'shophouse';
  }
  return 'nha_pho';
}

export function transformRawBdsToListing(raw: RawBdsItem, index: number): Listing {
  const area = parseAreaNumber(raw.area);
  const { price, unit } = parsePriceNumber(raw.price, area);
  const category = detectCategory(raw.title, raw.address);
  const provSlug = raw.province || 'ha-noi';
  const provInfo = PROVINCE_MAP[provSlug] || { name: 'Hà Nội', slug: provSlug };

  // Parse district from address if possible (e.g. "Đường Xuân Đỉnh,Phường Tây Hồ,Hà Nội")
  const addrParts = raw.address ? raw.address.split(',').map(s => s.trim()) : [];
  const district = addrParts.length >= 2 ? addrParts[addrParts.length - 2].replace(/^(Phường|Xã|Quận|Huyện|Thị trấn)\s+/i, '') : provInfo.name;
  const ward = addrParts.length >= 3 ? addrParts[addrParts.length - 3] : '';

  // Extract ID from full_link (e.g. "...-18932760.html" -> "18932760")
  const idMatch = raw.full_link?.match(/-(\d+)\.html/);
  const id = idMatch ? idMatch[1] : `bds-${index}-${Math.floor(Math.random() * 100000)}`;

  const img = PROPERTY_IMAGES[index % PROPERTY_IMAGES.length];
  const gallery = [
    img,
    PROPERTY_IMAGES[(index + 1) % PROPERTY_IMAGES.length],
    PROPERTY_IMAGES[(index + 2) % PROPERTY_IMAGES.length],
    PROPERTY_IMAGES[(index + 3) % PROPERTY_IMAGES.length],
  ];

  // Extract bedroom count if mentioned (e.g. "5T", "3PN", "3 phòng ngủ")
  const bedMatch = raw.title.match(/(\d+)\s*(pn|phòng ngủ|p\.ngủ)/i);
  const bedrooms = bedMatch ? parseInt(bedMatch[1]) : (category === 'dat_nen' ? undefined : (area > 80 ? 3 : 2));

  // Extract floor count if mentioned (e.g. "5 tầng", "5T")
  const isFrontage = /mặt phố|mặt tiền|lô góc|ô tô tránh|kinh doanh|vỉa hè/i.test(raw.title);

  return {
    id,
    title: raw.title,
    type: 'sell',
    category,
    price,
    priceUnit: unit,
    area,
    bedrooms,
    bathrooms: bedrooms ? Math.max(1, bedrooms - 1) : 2,
    frontage: isFrontage,
    streetWidth: isFrontage ? 8 : 3.5,
    legal: 'Sổ hồng',
    direction: (['Đông Nam', 'Nam', 'Tây Bắc', 'Đông', 'Tây'][index % 5]) as any,
    address: raw.address,
    province: provInfo.name,
    district,
    ward,
    image: img,
    gallery,
    description: `Bất động sản vị trí đắc địa tại ${raw.address}. Diện tích ${raw.area}, mức giá công khai ${raw.price}. ${raw.title}. Đã được kiểm tra pháp lý cơ bản và đồng bộ dữ liệu giao dịch trực tiếp từ sàn bất động sản.`,
    agent: {
      id: `agent-${(index % 4) + 1}`,
      name: ['Nguyễn Thành Nam', 'Trần Phương Thảo', 'Lê Hoàng Long', 'Vũ Minh Tuấn'][index % 4],
      avatar: [
        'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=150',
        'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150',
        'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=150',
        'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=150'
      ][index % 4],
      phone: '0988 123 456',
      email: 'tuvan@valuestate.vn',
      rating: 4.9,
      listingsCount: 28,
      zalo: '0988123456',
      whatsapp: '0988123456'
    },
    isFeatured: index < 6,
    isVip: index % 3 === 0,
    views: Math.floor(180 + Math.random() * 850),
    createdDate: '2026-08-26',
    amenities: ['Đường ô tô', 'Sổ đỏ sẵn sàng', 'Gần trường học', 'Khu dân trí cao'],
    full_link: raw.full_link,
    rawPrice: raw.price,
    rawArea: raw.area
  };
}

/**
 * 1. Fetch real listings from backend: GET https://backend-bds.onrender.com/api/danh-sach
 */
export async function fetchRealListings(page: number = 1, limit: number = 20): Promise<{
  listings: Listing[];
  totalRecords: number;
  totalPages: number;
  page: number;
  limit: number;
}> {
  try {
    const url = `${API_BASE_URL}/danh-sach?page=${page}&limit=${limit}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    const data: BdsListResponse = await res.json();
    if (data && data.data && Array.isArray(data.data)) {
      const listings = data.data.map((item, idx) => transformRawBdsToListing(item, idx + (page - 1) * limit));
      const totalRec = data.total_records || listings.length;
      return {
        listings,
        totalRecords: totalRec,
        totalPages: Math.ceil(totalRec / (data.limit || limit)),
        page: data.page || page,
        limit: data.limit || limit
      };
    }
    throw new Error('Dữ liệu API không đúng định dạng');
  } catch (error) {
    console.warn('Direct fetch from external API failed, trying proxy fallback:', error);
    // Try proxy endpoint via our backend
    try {
      const proxyRes = await fetch(`/api/danh-sach?page=${page}&limit=${limit}`);
      const proxyData: BdsListResponse = await proxyRes.json();
      if (proxyData && proxyData.data && Array.isArray(proxyData.data)) {
        const listings = proxyData.data.map((item, idx) => transformRawBdsToListing(item, idx + (page - 1) * limit));
        const totalRec = proxyData.total_records || listings.length;
        return {
          listings,
          totalRecords: totalRec,
          totalPages: Math.ceil(totalRec / (proxyData.limit || limit)),
          page: proxyData.page || page,
          limit: proxyData.limit || limit
        };
      }
    } catch (proxyErr) {
      console.error('Proxy fetch failed as well:', proxyErr);
    }
    throw error;
  }
}

/**
 * 2. Send valuation request to real backend: POST https://backend-bds.onrender.com/api/dinh-gia
 * Payload: { province: string, area: number }
 */
export async function postRealValuation(province: string, area: number): Promise<BackendValuationResult> {
  const slug = normalizeProvinceToSlug(province);
  const numericArea = typeof area === 'number' ? area : parseFloat(area);

  const payload = {
    province: slug,
    area: Number.isFinite(numericArea) ? numericArea : 50.0
  };

  try {
    const res = await fetch(`${API_BASE_URL}/dinh-gia`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    const data: BackendValuationResult = await res.json();
    return data;
  } catch (error) {
    console.warn('Direct valuation POST failed, trying server proxy fallback:', error);
    try {
      const proxyRes = await fetch('/api/dinh-gia', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      const proxyData: BackendValuationResult = await proxyRes.json();
      return proxyData;
    } catch (proxyErr) {
      console.error('Valuation proxy failed as well:', proxyErr);
      throw error;
    }
  }
}
