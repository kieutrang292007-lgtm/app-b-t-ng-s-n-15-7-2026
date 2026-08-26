import React, { useState, useMemo, useEffect } from 'react';
import { Search, MapPin, SlidersHorizontal, Grid, Map, Sparkles, Filter, Navigation, Compass, RefreshCw, Eye, Database, ChevronLeft, ChevronRight } from 'lucide-react';
import { Listing, PropertyCategory, PropertyType } from '../types';
import { mockListings } from '../data/mockData';
import { fetchRealListings } from '../services/bdsApi';

interface SearchTabProps {
  initialType: PropertyType;
  initialCategory: PropertyCategory | 'all';
  initialDistrict: string;
  onOpenListing: (listing: Listing) => void;
}

export default function SearchTab({
  initialType,
  initialCategory,
  initialDistrict,
  onOpenListing
}: SearchTabProps) {
  // Backend real listings state
  const [listings, setListings] = useState<Listing[]>(mockListings);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(100);
  const [totalRecords, setTotalRecords] = useState<number>(60000);
  const [isLiveConnected, setIsLiveConnected] = useState<boolean>(false);

  // Filter States
  const [type, setType] = useState<PropertyType>(initialType);
  const [category, setCategory] = useState<PropertyCategory | 'all'>(initialCategory);
  const [district, setDistrict] = useState<string>(initialDistrict);
  const [priceMax, setPriceMax] = useState<number>(50); // Billion VND max slider
  const [areaMin, setAreaMin] = useState<number>(20); // m2 min slider
  const [bedrooms, setBedrooms] = useState<number | 'all'>('all');
  const [legal, setLegal] = useState<string>('all');
  const [direction, setDirection] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<string>('newest');

  // Map States
  const [mapMode, setMapMode] = useState<boolean>(true); // Split view layout
  const [radiusSearch, setRadiusSearch] = useState<boolean>(false);
  const [heatmapEnabled, setHeatmapEnabled] = useState<boolean>(false);
  const [drawnSearch, setDrawnSearch] = useState<boolean>(false);
  const [hoveredListingId, setHoveredListingId] = useState<string | null>(null);

  // Fetch real listings
  const loadListings = async (page: number) => {
    setIsLoading(true);
    try {
      const res = await fetchRealListings(page, 30);
      if (res && res.listings.length > 0) {
        setListings(res.listings);
        setTotalPages(res.totalPages || 100);
        setTotalRecords(res.totalRecords || 60000);
        setIsLiveConnected(true);
      }
    } catch (err) {
      console.warn('Fallback to cached listings:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadListings(currentPage);
  }, [currentPage]);

  // Synchronize when parent changes initial properties
  React.useEffect(() => {
    setType(initialType);
    setCategory(initialCategory);
    setDistrict(initialDistrict);
  }, [initialType, initialCategory, initialDistrict]);

  // Reset Filters
  const handleResetFilters = () => {
    setType('sell');
    setCategory('all');
    setDistrict('');
    setPriceMax(50);
    setAreaMin(20);
    setBedrooms('all');
    setLegal('all');
    setDirection('all');
    setSortOrder('newest');
    setRadiusSearch(false);
    setHeatmapEnabled(false);
    setDrawnSearch(false);
  };

  // Filter listings based on selections
  const filteredListings = useMemo(() => {
    return listings
      .filter((listing) => {
        // Category filter
        if (category !== 'all' && listing.category !== category) return false;

        // Location query filter
        if (district.trim() !== '') {
          const q = district.toLowerCase();
          const matchLoc = 
            (listing.province && listing.province.toLowerCase().includes(q)) ||
            (listing.district && listing.district.toLowerCase().includes(q)) ||
            (listing.address && listing.address.toLowerCase().includes(q)) ||
            (listing.title && listing.title.toLowerCase().includes(q));
          if (!matchLoc) return false;
        }

        // Sizing & Price boundaries
        if (listing.price > 0 && listing.price > priceMax) return false;
        if (listing.area > 0 && listing.area < areaMin) return false;

        // Bedrooms
        if (bedrooms !== 'all' && listing.bedrooms && listing.bedrooms !== bedrooms) return false;

        // Legals docs
        if (legal !== 'all' && listing.legal && listing.legal !== legal) return false;

        // Direction
        if (direction !== 'all' && listing.direction && listing.direction !== direction) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortOrder === 'newest') {
          return new Date(b.createdDate || '').getTime() - new Date(a.createdDate || '').getTime();
        }
        if (sortOrder === 'price-asc') {
          return a.price - b.price;
        }
        if (sortOrder === 'price-desc') {
          return b.price - a.price;
        }
        if (sortOrder === 'area-desc') {
          return b.area - a.area;
        }
        return b.views - a.views;
      });
  }, [listings, type, category, district, priceMax, areaMin, bedrooms, legal, direction, sortOrder]);

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-140px)] border border-gray-150 dark:border-slate-800 rounded-2xl overflow-hidden shadow-inner bg-gray-50/20 dark:bg-slate-950" id="advanced-search-layout">
      
      {/* LEFT: Complete Filters Sidebar & Results (Scrollable) */}
      <aside className="w-full lg:w-[420px] bg-white dark:bg-slate-900 border-r border-gray-150 dark:border-slate-800 flex flex-col h-full z-10" id="filter-sidebar">
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-100 dark:border-slate-800 space-y-3 shrink-0">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold flex items-center gap-1.5 text-gray-800 dark:text-slate-100">
              <Filter size={15} className="text-emerald-600" />
              Bộ Lọc Bất Động Sản nâng cao
            </h2>
            <button 
              onClick={handleResetFilters}
              className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 hover:underline"
            >
              <RefreshCw size={11} /> Thiết lập lại
            </button>
          </div>

          {/* Quick Buy/Rent Selection Tab */}
          <div className="grid grid-cols-2 p-1 bg-gray-50 dark:bg-slate-850 rounded-lg">
            <button
              onClick={() => { setType('sell'); setPriceMax(50); }}
              className={`py-1 text-xs font-bold rounded-md transition-all ${
                type === 'sell' ? 'bg-emerald-600 text-white shadow-sm' : 'text-gray-500 hover:text-gray-850 dark:text-slate-400'
              }`}
            >
              Cần Bán
            </button>
            <button
              onClick={() => { setType('rent'); setPriceMax(60); }}
              className={`py-1 text-xs font-bold rounded-md transition-all ${
                type === 'rent' ? 'bg-teal-600 text-white shadow-sm' : 'text-gray-500 hover:text-gray-850 dark:text-slate-400'
              }`}
            >
              Cho Thuê
            </button>
          </div>
        </div>

        {/* Scrollable Filters Body */}
        <div className="p-4 space-y-5 overflow-y-auto flex-1 text-xs border-b border-gray-100 dark:border-slate-800" id="sidebar-filters-scroll">
          
          {/* 1. Location input */}
          <div className="space-y-1.5">
            <label className="block font-bold text-gray-500 dark:text-slate-400">Vị trí, dự án hoặc từ khóa</label>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-2.5 text-gray-400" />
              <input
                type="text"
                placeholder="Nhập Quận 2, Thảo Điền, Hà Nội..."
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full py-2 pl-9 pr-3 border border-gray-200 dark:border-slate-700 dark:bg-slate-850 rounded-lg outline-none focus:border-emerald-500 font-semibold"
              />
            </div>
          </div>

          {/* 2. Group Segmented Categories selection */}
          <div className="space-y-1.5">
            <label className="block font-bold text-gray-500 dark:text-slate-400">Danh mục loại hình</label>
            <div className="grid grid-cols-2 gap-1 bg-gray-50 dark:bg-slate-800 p-1 rounded-lg">
              {[
                { id: 'all', label: 'Tất cả' },
                { id: 'chung_cu', label: 'Chung cư' },
                { id: 'nha_pho', label: 'Nhà riêng' },
                { id: 'biet_thu', label: 'Biệt thự' },
                { id: 'dat_nen', label: 'Đất phân lô' }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setCategory(item.id as any)}
                  className={`py-1 text-[11px] font-semibold rounded-md transition-all ${
                    category === item.id 
                      ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-white shadow-xs font-bold' 
                      : 'text-gray-500'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Slider: Max Price range */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center font-bold text-gray-500 dark:text-slate-400">
              <span>Đại lượng Giá tối đa</span>
              <span className="text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/35 px-1.5 py-0.5 rounded text-[10px]">
                Dưới {priceMax} {type === 'sell' ? 'Tỷ' : 'M triệu/tháng'}
              </span>
            </div>
            <input
              type="range"
              min="1"
              max={type === 'sell' ? '50' : '60'}
              value={priceMax}
              onChange={(e) => setPriceMax(Number(e.target.value))}
              className="w-full accent-emerald-600 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-400">
              <span>1 {type === 'sell' ? 'Tỷ' : 'Triệu'}</span>
              <span>{type === 'sell' ? '50 Tỷ' : '60 Triệu/tháng'}</span>
            </div>
          </div>

          {/* 4. Slider: Min Area */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center font-bold text-gray-500 dark:text-slate-400">
              <span>Diện tích sử dụng tối thiểu</span>
              <span className="text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-1.5 py-0.5 rounded text-[10px]">
                Từ {areaMin} m² trở lên
              </span>
            </div>
            <input
              type="range"
              min="20"
              max="350"
              value={areaMin}
              onChange={(e) => setAreaMin(Number(e.target.value))}
              className="w-full accent-emerald-600 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-400">
              <span>20 m²</span>
              <span>350 m²</span>
            </div>
          </div>

          {/* 5. Bedrooms selector */}
          <div className="space-y-1.5">
            <label className="block font-bold text-gray-500 dark:text-slate-400">Số phòng ngủ tối thiểu</label>
            <div className="flex gap-1.5">
              {['all', 1, 2, 3, 4, 5].map((bed) => (
                <button
                  key={bed}
                  onClick={() => setBedrooms(bed as any)}
                  className={`flex-1 py-1 text-center font-bold border rounded-lg transition-all text-xs ${
                    bedrooms === bed
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700 dark:bg-slate-800 dark:text-white dark:border-slate-600'
                      : 'border-gray-200 text-gray-600 dark:border-slate-700 dark:text-slate-400'
                  }`}
                >
                  {bed === 'all' ? 'Tất cả' : `${bed} PN`}
                </button>
              ))}
            </div>
          </div>

          {/* 6. Legal and directions filters */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block font-bold text-gray-500 dark:text-slate-400">Hồ sơ pháp lý</label>
              <select
                value={legal}
                onChange={(e) => setLegal(e.target.value)}
                className="w-full py-1.5 px-2 border border-gray-200 dark:border-slate-700 dark:bg-slate-800 rounded-lg outline-none font-semibold text-xs"
              >
                <option value="all">Mọi loại pháp lý</option>
                <option value="Sổ hồng">Có Sổ hồng</option>
                <option value="Sổ đỏ">Có Sổ đỏ</option>
                <option value="Hợp đồng mua bán">Hỗ trợ HĐMB</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block font-bold text-gray-500 dark:text-slate-400">Hướng nhà</label>
              <select
                value={direction}
                onChange={(e) => setDirection(e.target.value)}
                className="w-full py-1.5 px-2 border border-gray-200 dark:border-slate-700 dark:bg-slate-800 rounded-lg outline-none font-semibold text-xs"
              >
                <option value="all">Mọi hướng</option>
                <option value="Đông">Hướng Đông</option>
                <option value="Tây">Hướng Tây</option>
                <option value="Nam">Hướng Nam</option>
                <option value="Bắc">Hướng Bắc</option>
                <option value="Đông Nam">Đông Nam</option>
                <option value="Đông Bắc">Đông Bắc</option>
                <option value="Tây Nam">Tây Nam</option>
                <option value="Tây Bắc">Tây Bắc</option>
              </select>
            </div>
          </div>

        </div>

        {/* List Results Box (Scrolling inside sidebar bottom) */}
        <div className="flex-1 overflow-y-auto bg-gray-50/50 dark:bg-slate-900/40 p-3 flex flex-col" id="sidebar-results-scroll">
          <div className="flex justify-between items-center px-1 mb-2">
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
              {isLoading ? 'Đang tải...' : `${filteredListings.length} BĐS / Trang ${currentPage}`}
            </span>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="text-[10px] font-bold border-none outline-none dark:bg-slate-900 text-gray-650 cursor-pointer dark:text-slate-300"
            >
              <option value="newest">Ngày đăng: Mới nhất</option>
              <option value="price-asc">Giá: Thấp lên Cao</option>
              <option value="price-desc">Giá: Cao xuống Thấp</option>
              <option value="area-desc">Diện tích: Lớn nhất</option>
              <option value="views-desc">Độ phổ biến: Hot nhất</option>
            </select>
          </div>

          <div className="space-y-2.5 flex-1" id="results-list-block">
            {isLoading ? (
              <div className="space-y-2 py-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="bg-white dark:bg-slate-800 p-3 rounded-xl border border-gray-100 dark:border-slate-700 animate-pulse flex gap-3">
                    <div className="w-16 h-16 bg-gray-200 dark:bg-slate-700 rounded-lg"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-gray-200 dark:bg-slate-700 rounded w-3/4"></div>
                      <div className="h-2.5 bg-gray-200 dark:bg-slate-700 rounded w-1/2"></div>
                      <div className="h-3 bg-gray-200 dark:bg-slate-700 rounded w-1/3"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredListings.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <MapPin size={24} className="mx-auto text-gray-300 animate-bounce" />
                <p className="text-gray-450 dark:text-slate-400 text-xs font-bold">Không tìm thấy bất động sản nào khớp bộ lọc!</p>
                <button
                  onClick={handleResetFilters}
                  className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-450 px-3 py-1 rounded-lg"
                >
                  Xóa bộ lọc để thử lại
                </button>
              </div>
            ) : (
              filteredListings.map((listing) => (
                <div
                  key={listing.id}
                  id={`search-card-${listing.id}`}
                  onClick={() => onOpenListing(listing)}
                  onMouseEnter={() => setHoveredListingId(listing.id)}
                  onMouseLeave={() => setHoveredListingId(null)}
                  className={`bg-white dark:bg-slate-800 p-2.5 rounded-xl border cursor-pointer hover:border-emerald-500 shadow-xs transition-all flex gap-3 ${
                    hoveredListingId === listing.id ? 'border-emerald-500 ring-1 ring-emerald-500/20' : 'border-gray-150 dark:border-slate-700/80'
                  }`}
                >
                  <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0 bg-slate-100 relative">
                    <img 
                      src={listing.image} 
                      alt="" 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                    {listing.rawArea && (
                      <span className="absolute bottom-1 right-1 bg-black/70 text-white text-[9px] px-1 rounded font-mono">
                        {listing.rawArea.replace('Diện tích:', '')}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div className="space-y-0.5">
                      <h4 className="font-extrabold text-gray-800 dark:text-slate-100 text-xs line-clamp-1 truncate hover:text-emerald-600">
                        {listing.title}
                      </h4>
                      <p className="text-[10px] text-gray-400 truncate flex items-center gap-0.5">
                        <MapPin size={10} className="text-rose-500 shrink-0" /> {listing.address}
                      </p>
                    </div>
                    
                    <div className="flex justify-between items-center border-t border-gray-50 dark:border-slate-750 pt-1.5">
                      <span className="text-xs font-black text-rose-600 dark:text-rose-400 font-sans">
                        {listing.rawPrice ? listing.rawPrice.replace('Giá:', '') : `${listing.price} Tỷ`}
                      </span>
                      <span className="text-[9px] text-gray-450 font-mono">
                        {listing.province}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Pagination Controls */}
          <div className="pt-3 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between text-xs mt-2 shrink-0">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage <= 1 || isLoading}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer text-[11px] font-bold"
            >
              <ChevronLeft size={12} /> Trước
            </button>
            <span className="text-[11px] font-mono text-gray-500 dark:text-slate-400">
              Trang <strong>{currentPage}</strong> / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages || isLoading}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer text-[11px] font-bold"
            >
              Sau <ChevronRight size={12} />
            </button>
          </div>
        </div>
      </aside>

      {/* RIGHT: High-Contrast Vector Mockup Interactive Map Panel */}
      <section className="flex-1 relative h-full bg-slate-950 flex flex-col justify-between text-white" id="search-map-panel">
        
        {/* Map Control Board (Floating atop the map) */}
        <div className="absolute top-4 left-4 right-4 z-10 flex flex-wrap gap-2 justify-between items-center" id="map-controls">
          <div className="flex gap-2 bg-slate-900/90 text-xs p-1.5 rounded-xl border border-slate-700/50 backdrop-blur-md shadow-lg">
            <button
              onClick={() => setRadiusSearch(!radiusSearch)}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1 font-bold tracking-wide transition-all ${
                radiusSearch ? 'bg-emerald-600 text-white' : 'hover:bg-slate-800 text-gray-300'
              }`}
            >
              <Navigation size={12} className={radiusSearch ? 'animate-spin' : ''} />
              Quét bán kính 2km
            </button>
            <button
              onClick={() => setHeatmapEnabled(!heatmapEnabled)}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1 font-bold tracking-wide transition-all ${
                heatmapEnabled ? 'bg-teal-600 text-white' : 'hover:bg-slate-800 text-gray-300'
              }`}
            >
              <Grid size={12} />
              Bản đồ nhiệt (Heatmap)
            </button>
            <button
              onClick={() => setDrawnSearch(!drawnSearch)}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1 font-bold tracking-wide transition-all ${
                drawnSearch ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800 text-gray-300'
              }`}
            >
              <Compass size={12} />
              Vẽ vùng tìm kiếm
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-2 bg-emerald-650 text-white text-[10px] font-black tracking-wide uppercase px-3 py-2 rounded-xl backdrop-blur bg-emerald-600 border border-emerald-500/30 shadow-lg">
            <Sparkles size={11} className="animate-spin" /> Bản đồ định giá AI vệ tinh hoạt động
          </div>
        </div>

        {/* High-Accuracy Styled Map Background Simulation Canvas */}
        <div className="w-full h-full relative overflow-hidden" id="map-simulation-canvas">
          {/* Custom vector drawing representing streets and rivers */}
          <div className="absolute inset-0 bg-slate-900 cursor-grab active:cursor-grabbing flex flex-col justify-center items-center">
            
            {/* Sông Sài Gòn Vector background shape */}
            <div className="absolute top-1/3 left-0 w-full h-24 bg-teal-900/20 transform -rotate-12 blur-md z-0 flex justify-center items-center">
              <span className="text-[10px] tracking-widest text-teal-300/40 font-bold uppercase select-none">Sông Sài Gòn (Giả lập vị trí địa lý)</span>
            </div>

            {/* Intersecting Streets Lines */}
            <div className="absolute h-full w-4 bg-slate-800/80 left-1/4 z-0"></div>
            <div className="absolute h-full w-6 bg-slate-850/80 left-2/3 rotate-45 z-0"></div>
            <div className="absolute w-full h-4 bg-slate-800/80 top-1/2 z-0"></div>
            <div className="absolute w-full h-5 bg-slate-850/80 top-1/4 -rotate-12 z-0"></div>

            {/* Radius search visual bubble ring */}
            {radiusSearch && (
              <div className="absolute w-72 h-72 rounded-full border-2 border-emerald-500 bg-emerald-500/10 animate-pulse z-0 flex items-center justify-center">
                <span className="text-[10px] font-bold text-emerald-400 bg-slate-900/90 px-2 py-0.5 rounded-full border border-emerald-500/30">
                  Phạm vi Quét BĐS 2km
                </span>
              </div>
            )}

            {/* Drawn search Area */}
            {drawnSearch && (
              <svg className="absolute inset-0 w-full h-full z-0 pointer-events-none">
                <path 
                  d="M 120 180 L 320 150 L 410 320 L 210 380 Z" 
                  fill="rgba(99, 102, 241, 0.15)" 
                  stroke="#6366f1" 
                  strokeWidth="2" 
                  strokeDasharray="4,4"
                />
                <text x="210" y="260" fill="#a5b4fc" fontSize="10" fontWeight="bold">Vùng vẽ tự do</text>
              </svg>
            )}

            {/* Heatmap overlay dots */}
            {heatmapEnabled && (
              <div className="absolute inset-0 pointer-events-none z-0">
                <div className="absolute top-1/4 left-1/3 w-32 h-32 rounded-full bg-red-500/25 blur-3xl"></div>
                <div className="absolute top-1/2 left-2/3 w-40 h-40 rounded-full bg-orange-500/20 blur-3xl"></div>
                <div className="absolute bottom-1/4 left-1/2 w-48 h-48 rounded-full bg-yellow-500/15 blur-3xl"></div>
              </div>
            )}

            {/* Pins of listed properties (Positioned in custom offsets) */}
            {filteredListings.map((listing, idx) => {
              // Custom simple distribution offsets
              const positionStyles = [
                { top: '22%', left: '42%' },
                { top: '56%', left: '26%' },
                { top: '68%', left: '72%' },
                { top: '15%', left: '68%' },
                { top: '48%', left: '55%' },
                { top: '78%', left: '38%' },
              ];
              const pos = positionStyles[idx % positionStyles.length];
              const isHovered = hoveredListingId === listing.id;

              return (
                <div
                  key={listing.id}
                  onClick={() => onOpenListing(listing)}
                  onMouseEnter={() => setHoveredListingId(listing.id)}
                  onMouseLeave={() => setHoveredListingId(null)}
                  style={{ top: pos.top, left: pos.left }}
                  className={`absolute z-10 transition-transform duration-200 cursor-pointer ${
                    isHovered ? 'scale-110 z-20' : 'scale-100'
                  }`}
                  id={`map-pin-${listing.id}`}
                >
                  {/* Pin Shape */}
                  <div className="flex flex-col items-center">
                    <div className={`px-2.5 py-1.5 rounded-full text-[11px] font-black border text-white shadow-lg flex items-center gap-1 transition-all ${
                      isHovered 
                        ? 'bg-rose-600 border-white ring-2 ring-rose-500/30' 
                        : 'bg-slate-900/95 border-emerald-500'
                    }`}>
                      <MapPin size={10} className="text-rose-450" />
                      <span>{listing.price} {listing.type === 'sell' ? 'Tỷ' : 'Tr'}</span>
                    </div>
                    {/* Small pin tail */}
                    <div className={`w-2 h-2 rotate-45 -mt-1 border-r border-b ${
                      isHovered ? 'bg-rose-600 border-white' : 'bg-slate-900 border-emerald-500'
                    }`}></div>
                  </div>
                </div>
              );
            })}

          </div>
        </div>

        {/* Map Guidelines Footer label */}
        <div className="absolute bottom-4 left-4 bg-slate-900/90 text-[10px] font-mono p-2.5 rounded-lg border border-slate-800 backdrop-blur-md text-gray-450 flex items-center gap-1.5">
          <Navigation size={11} className="text-emerald-500" />
          <span>Nhấp đúp vào Ghim để mở Thấu kính Thẩm định và hồ sơ môi giới.</span>
        </div>

      </section>

    </div>
  );
}
