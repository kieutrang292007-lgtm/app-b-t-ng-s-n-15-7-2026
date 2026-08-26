import React, { useState, useEffect } from 'react';
import { Search, MapPin, Sparkles, Building2, Eye, Compass, TrendingUp, ChevronRight, FileText, Database, RefreshCw } from 'lucide-react';
import { Listing, NewsPost, PropertyCategory, PropertyType } from '../types';
import { mockListings, mockNews } from '../data/mockData';
import { fetchRealListings } from '../services/bdsApi';

interface HomeTabProps {
  onSearchTrigger: (type: PropertyType, category: PropertyCategory | 'all', district: string) => void;
  onOpenListing: (listing: Listing) => void;
  onOpenNewsPost: (post: NewsPost) => void;
  setCurrentTab: (tab: string) => void;
}

export default function HomeTab({
  onSearchTrigger,
  onOpenListing,
  onOpenNewsPost,
  setCurrentTab
}: HomeTabProps) {
  const [searchType, setSearchType] = useState<PropertyType>('sell');
  const [searchCategory, setSearchCategory] = useState<PropertyCategory | 'all'>('all');
  const [searchDistrict, setSearchDistrict] = useState<string>('');

  const [listings, setListings] = useState<Listing[]>(mockListings);
  const [isLoadingListings, setIsLoadingListings] = useState<boolean>(false);
  const [totalBackendRecords, setTotalBackendRecords] = useState<number>(60000);
  const [isBackendConnected, setIsBackendConnected] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    const loadBackendData = async () => {
      setIsLoadingListings(true);
      try {
        const result = await fetchRealListings(1, 18);
        if (isMounted && result && result.listings.length > 0) {
          setListings(result.listings);
          setTotalBackendRecords(result.totalRecords);
          setIsBackendConnected(true);
        }
      } catch (err) {
        console.warn('Could not load listings from backend, using default cache:', err);
      } finally {
        if (isMounted) setIsLoadingListings(false);
      }
    };

    loadBackendData();
    return () => { isMounted = false; };
  }, []);

  const handleRefresh = async () => {
    setIsLoadingListings(true);
    try {
      const result = await fetchRealListings(1, 18);
      if (result && result.listings.length > 0) {
        setListings(result.listings);
        setTotalBackendRecords(result.totalRecords);
        setIsBackendConnected(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingListings(false);
    }
  };

  const hotAreas = [
    { name: 'Tây Hồ, Hà Nội', count: 120, image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&q=80&w=300' },
    { name: 'Cầu Giấy, Hà Nội', count: 95, image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=300' },
    { name: 'Thảo Điền, TP. Hồ Chí Minh', count: 85, image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=300' },
    { name: 'Sơn Trà, Đà Nẵng', count: 42, image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=300' }
  ];

  const handleSearchCommit = () => {
    onSearchTrigger(searchType, searchCategory, searchDistrict);
  };

  return (
    <div className="space-y-12 pb-16" id="home-tab-container">
      
      {/* 1. Hero Section */}
      <section className="relative rounded-3xl overflow-hidden bg-slate-900 text-white min-h-[480px] flex items-center px-6 sm:px-12 py-16 shadow-2xl" id="hero-banner">
        {/* Background Image decoration */}
        <div className="absolute inset-0 z-0 opacity-40 mix-blend-overlay">
          <img 
            src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1200" 
            alt="Real estate preview" 
            className="w-full h-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-900/90 to-transparent z-0"></div>

        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-semibold backdrop-blur-md animate-bounce border border-emerald-500/30">
            <Sparkles size={13} />
            Định giá thông minh bằng Trí tuệ Nhân tạo & Dữ liệu Backend trực tiếp
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            Thẩm Định Chính Xác,<br className="hidden sm:inline" /> Dữ Liệu Thực Với <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">ValuEstate AI</span>
          </h1>
          <p className="text-gray-300 sm:text-lg max-w-xl font-medium leading-relaxed">
            Hệ thống kết nối trực tiếp cơ sở dữ liệu hơn {totalBackendRecords.toLocaleString('vi-VN')} tin đăng bất động sản thực tế, định giá chính xác theo đơn giá thị trường 2026.
          </p>

          {/* Quick Search Tab and Input Wrapper */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-2xl text-gray-800 dark:text-slate-100 max-w-2xl border border-gray-100 dark:border-slate-800" id="hero-search-box">
            {/* Sell/Rent buttons */}
            <div className="flex gap-2 mb-3 border-b border-gray-100 dark:border-slate-800 pb-2">
              <button
                onClick={() => setSearchType('sell')}
                className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  searchType === 'sell'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800'
                }`}
              >
                Mua Bán BĐS
              </button>
              <button
                onClick={() => setSearchType('rent')}
                className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  searchType === 'rent'
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800'
                }`}
              >
                Cho Thuê
              </button>
            </div>

            {/* Form Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
              <div>
                <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Loại BĐS</label>
                <select
                  value={searchCategory}
                  onChange={(e) => setSearchCategory(e.target.value as any)}
                  className="w-full text-xs font-semibold py-2 px-3 border border-gray-250 dark:border-slate-750 dark:bg-slate-850 rounded-lg outline-none"
                >
                  <option value="all">Tất cả danh mục</option>
                  <option value="nha_pho">Nhà riêng, mặt phố</option>
                  <option value="chung_cu">Căn hộ chung cư</option>
                  <option value="dat_nen">Đất nền phân lô</option>
                  <option value="biet_thu">Biệt thự đơn / song lập</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Khu vực / Tỉnh thành</label>
                <div className="relative">
                  <MapPin size={14} className="absolute left-3 top-2.5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Hà Nội, Cầu Giấy, Tây Hồ..."
                    value={searchDistrict}
                    onChange={(e) => setSearchDistrict(e.target.value)}
                    className="w-full text-xs font-semibold py-2 pl-9 pr-3 border border-gray-250 dark:border-slate-750 dark:bg-slate-850 rounded-lg outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 sm:pt-0 sm:mt-4">
                <button
                  onClick={handleSearchCommit}
                  className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2.5 px-4 rounded-lg cursor-pointer transition-all shadow-md active:scale-95"
                >
                  <Search size={14} />
                  Tìm Kiếm Ngay
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Core CTA: AI Appraiser Direct Link */}
      <section className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-slate-800/40 dark:to-teal-950/20 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 border border-emerald-100 dark:border-slate-800" id="ai-cta-block">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/50 dark:bg-emerald-950/50 dark:text-emerald-400 px-2.5 py-1 rounded-full">
              Công Cụ Mấu Chốt
            </span>
            <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 font-bold bg-white dark:bg-slate-800 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
              POST /api/dinh-gia
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
            Bạn cần định giá chính xác tài sản nhà đất của mình?
          </h2>
          <p className="text-gray-600 dark:text-slate-300 text-sm max-w-xl">
            Sử dụng công cụ Thẩm định giá BĐS kết nối trực tiếp máy chủ Backend. Nhập Tỉnh/Thành phố và Diện tích để nhận ngay kết quả dự đoán (gia_dinh_gia_du_doan) và đơn giá thị trường.
          </p>
        </div>
        <button
          onClick={() => setCurrentTab('valuation')}
          className="flex items-center gap-2 bg-emerald-600 dark:bg-emerald-500 text-white hover:opacity-90 font-bold text-xs px-6 py-3.5 rounded-xl cursor-pointer shadow-lg transition-all transform hover:-translate-y-0.5"
        >
          <Sparkles size={16} />
          Trải Nghiệm Định Giá AI
        </button>
      </section>

      {/* 3. Featured VIP Properties (BĐS Nổi Bật từ Backend thật) */}
      <section className="space-y-6" id="vip-properties-section">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                <Building2 size={22} className="text-emerald-600" />
                Danh Sách Nhà Đất Thực Tế Mới Nhất
              </h2>
              {isBackendConnected && (
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono font-bold bg-emerald-50 dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded border border-emerald-200 dark:border-slate-700">
                  <Database size={10} /> Live: GET /api/danh-sach
                </span>
              )}
            </div>
            <p className="text-gray-500 dark:text-slate-400 text-xs">
              Dữ liệu được cập nhật trực tiếp từ Backend Bất Động Sản với hơn {totalBackendRecords.toLocaleString('vi-VN')} tin đăng thực tế
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleRefresh}
              disabled={isLoadingListings}
              className="flex items-center gap-1 text-xs font-semibold text-gray-600 hover:text-emerald-600 dark:text-slate-300 dark:hover:text-emerald-400 py-1.5 px-3 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xs cursor-pointer transition-all disabled:opacity-50"
            >
              <RefreshCw size={13} className={isLoadingListings ? 'animate-spin' : ''} />
              Làm mới dữ liệu
            </button>
            <button 
              onClick={() => setCurrentTab('search')}
              className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold text-xs"
            >
              Xem tất cả <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* Loading skeleton or Listings Grid */}
        {isLoadingListings && listings.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white dark:bg-slate-900 rounded-2xl p-4 space-y-3 border border-gray-100 dark:border-slate-800 animate-pulse">
                <div className="h-48 bg-gray-200 dark:bg-slate-800 rounded-xl"></div>
                <div className="h-4 bg-gray-200 dark:bg-slate-800 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 dark:bg-slate-800 rounded w-1/2"></div>
                <div className="h-6 bg-gray-200 dark:bg-slate-800 rounded w-1/3"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.slice(0, 9).map((listing) => (
              <div 
                key={listing.id}
                id={`listing-card-${listing.id}`}
                onClick={() => onOpenListing(listing)}
                className="group bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-gray-150 dark:border-slate-800 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer flex flex-col"
              >
                <div className="relative h-48 overflow-hidden">
                  <img 
                    src={listing.image} 
                    alt={listing.title} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  
                  {/* Badges positioning */}
                  <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap z-10">
                    <span className="bg-emerald-600 text-white text-[10px] font-black tracking-wide uppercase px-2 py-0.5 rounded-md shadow-sm">
                      {listing.category === 'chung_cu' ? 'CHUNG CƯ' : listing.category === 'dat_nen' ? 'ĐẤT NỀN' : listing.category === 'biet_thu' ? 'BIỆT THỰ' : 'NHÀ PHỐ'}
                    </span>
                    {listing.rawArea && (
                      <span className="bg-slate-900/80 text-white text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-xs">
                        {listing.rawArea.replace('Diện tích:', '')}
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-3 right-3 bg-slate-900/80 text-white backdrop-blur-sm text-[10px] font-medium px-2 py-1 rounded-md flex items-center gap-1">
                    <Eye size={12} /> {listing.views} lượt xem
                  </div>
                </div>

                {/* Body details */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">
                      {listing.province} • {listing.district}
                    </div>
                    <h3 className="font-extrabold text-sm text-gray-800 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-2 leading-snug">
                      {listing.title}
                    </h3>
                    <p className="text-gray-400 dark:text-slate-400 text-xs flex items-center gap-1 line-clamp-1">
                      <MapPin size={12} className="text-rose-500 shrink-0" /> {listing.address}
                    </p>
                  </div>

                  {/* Characteristics and Meta */}
                  <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-gray-500 dark:text-slate-400 border-t border-gray-100 dark:border-slate-800/60 pt-3">
                    <span>Diện tích: <strong className="text-gray-700 dark:text-slate-200">{listing.area}m²</strong></span>
                    {listing.bedrooms && <span>PN: <strong className="text-gray-700 dark:text-slate-200">{listing.bedrooms}</strong></span>}
                    <span>Pháp lý: <strong className="text-gray-700 dark:text-slate-200">{listing.legal}</strong></span>
                  </div>

                  <div className="flex items-center justify-between border-t border-gray-100 dark:border-slate-800/60 pt-3 flex-wrap gap-2">
                    <span className="text-base font-black text-rose-600 dark:text-rose-400 font-sans">
                      {listing.rawPrice ? listing.rawPrice.replace('Giá:', '') : `${listing.price} Tỷ`}
                    </span>
                    <span className="text-[10px] text-gray-400 bg-gray-50 dark:bg-slate-800 dark:text-slate-300 px-2 py-1 rounded">
                      Môi giới: {listing.agent.name}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. Hot Areas List */}
      <section className="space-y-6" id="hot-areas-section">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
            <Compass size={22} className="text-emerald-600" />
            Vị Trí Đất Đỏ - Nóng Sốt Thị Trường
          </h2>
          <p className="text-gray-500 dark:text-slate-400 text-xs">Các khu vực dẫn đầu về nhu cầu tìm kiếm và có biên độ tăng giá mạnh nhất năm 2026</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {hotAreas.map((area, index) => (
            <div 
              key={index} 
              onClick={() => onSearchTrigger('sell', 'all', area.name.split(',')[1]?.trim() || area.name)}
              className="group relative h-40 rounded-xl overflow-hidden cursor-pointer shadow-sm hover:shadow-lg transition-all"
            >
              <img 
                src={area.image} 
                alt={area.name} 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
              <div className="absolute bottom-3 left-3 right-3 text-white">
                <p className="font-extrabold text-xs sm:text-sm tracking-tight">{area.name}</p>
                <div className="flex items-center gap-1.5 text-[10px] text-emerald-300 mt-1 font-mono">
                  <TrendingUp size={12} /> {area.count}+ BĐS Ký gửi
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Recent News & Blogs */}
      <section className="space-y-6" id="news-section-homepage">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
              <FileText size={22} className="text-emerald-600" />
              Tin Tức Bất Động Sản Thị Trường
            </h2>
            <p className="text-gray-500 dark:text-slate-400 text-xs">Các phân tích quy hoạch mới, chỉ số bất động sản và cẩm nang kinh nghiệm giao dịch</p>
          </div>
          <button 
            onClick={() => setCurrentTab('news')}
            className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold text-xs"
          >
            Tất cả bài viết <ChevronRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {mockNews.map((post) => (
            <article 
              key={post.id} 
              onClick={() => onOpenNewsPost(post)}
              className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-xl overflow-hidden cursor-pointer shadow-sm hover:shadow-md transition-all flex flex-col"
            >
              <div className="h-40 overflow-hidden relative">
                <img 
                  src={post.image} 
                  alt={post.title} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute top-2 right-2 text-[10px] font-black bg-emerald-600 text-white py-0.5 px-2 rounded-full uppercase">
                  {post.category}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  <h3 className="font-extrabold text-sm text-gray-900 dark:text-white line-clamp-2 leading-snug">
                    {post.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {post.summary}
                  </p>
                </div>
                <div className="flex items-center justify-between text-[10px] text-gray-400 pt-2 border-t border-gray-50 dark:border-slate-800">
                  <span>{post.author}</span>
                  <span>{post.date}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

    </div>
  );
}

