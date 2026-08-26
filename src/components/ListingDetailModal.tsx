import React, { useState } from 'react';
import { X, MapPin, Star, Phone, MessageSquare, ExternalLink, Sparkles, Building2, Eye, Calendar, Compass, ShieldCheck } from 'lucide-react';
import { Listing } from '../types';

interface ListingDetailModalProps {
  listing: Listing | null;
  onClose: () => void;
  onOpenChat: (listing: Listing) => void;
}

export default function ListingDetailModal({
  listing,
  onClose,
  onOpenChat
}: ListingDetailModalProps) {
  if (!listing) return null;

  // Active picture slideshow inside the detailed viewport
  const [activeImg, setActiveImg] = useState<string>(listing.image);

  // Mock nearby community distance metrics
  const nearbyAmenities = [
    { name: 'Trường Quốc tế TH School', dist: '400 m', type: 'Trường học' },
    { name: 'Bệnh viện Quận 2 Lê Văn Thịnh', dist: '1.2 km', type: 'Bệnh viện' },
    { name: 'Siêu thị Mega Market Thảo Điền', dist: '700 m', type: 'Siêu thị' },
    { name: 'Vietcombank Phòng giao dịch', dist: '250 m', type: 'Ngân hàng' }
  ];

  const handleStartConsulting = () => {
    onOpenChat(listing);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-3xl w-full max-w-4xl max-h-[88vh] overflow-y-auto relative shadow-2xl p-5 sm:p-6 space-y-6" id="listing-detail-modal">
        
        {/* Close Button Trigger */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-gray-50 hover:bg-gray-100 text-gray-500 rounded-full dark:bg-slate-800 dark:hover:bg-slate-750 transition-all z-20 cursor-pointer"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        {/* Content Layout split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
          
          {/* LEFT: Pictures Album & Galleries (7 columns) */}
          <div className="lg:col-span-7 space-y-4">
            
            {/* Massive Master Display panel */}
            <div className="h-64 sm:h-80 w-full rounded-2xl overflow-hidden bg-slate-100 border border-gray-100 dark:border-slate-800 relative shadow-sm">
              <img 
                src={activeImg} 
                alt={listing.title} 
                className="w-full h-full object-cover transition-all" 
                referrerPolicy="no-referrer"
              />
              <span className="absolute bottom-3 left-3 bg-slate-900/80 text-white text-[10px] uppercase font-bold tracking-wider py-1 px-3.5 rounded-full backdrop-blur-sm shadow">
                {listing.category === 'chung_cu' ? 'Chung cư' : listing.category === 'nha_pho' ? 'Nhà riêng' : listing.category === 'dat_nen' ? 'Đất nền' : 'Biệt thự'}
              </span>
            </div>

            {/* Pagination Thumbnails */}
            <div className="flex gap-2 pb-2 overflow-x-auto" id="gallery-carousel">
              {listing.gallery.map((img, idx) => (
                <div
                  key={idx}
                  onClick={() => setActiveImg(img)}
                  className={`w-20 sm:w-24 aspect-video rounded-xl overflow-hidden cursor-pointer shrink-0 border-2 transition-all ${
                    activeImg === img ? 'border-emerald-500 scale-95 shadow' : 'border-transparent hover:border-gray-200'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>

            {/* Distance specifications tables */}
            <div className="space-y-3 bg-gray-50/50 dark:bg-slate-850 p-4 rounded-xl border border-gray-100 dark:border-slate-800">
              <h4 className="font-extrabold text-[11px] text-gray-500 uppercase tracking-widest flex items-center gap-1">
                <Compass size={13} className="text-emerald-600" />
                Đo lường Khoảng cách Hạ tầng lân lận
              </h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                {nearbyAmenities.map((amen, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-white dark:bg-slate-900 px-3 py-2 rounded-lg border border-gray-100 dark:border-slate-800/80 shadow-3xs">
                    <span className="font-bold text-gray-650 dark:text-slate-300">{amen.name}</span>
                    <strong className="text-emerald-700 dark:text-emerald-400 font-mono shrink-0 ml-2">{amen.dist}</strong>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT: Property Meta specifications & Brokers Contact Actions (5 columns) */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            
            {/* Property title and pricing recap */}
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1 text-[10px] text-gray-450 bg-gray-50 dark:bg-slate-800 px-2 py-1 rounded border border-gray-150 dark:border-slate-700 font-mono">
                <Eye size={11} /> {listing.views} Lượt xem bài viết
              </div>
              
              <h2 className="text-xl font-extrabold text-gray-900 dark:text-white leading-snug">
                {listing.title}
              </h2>
              
              <p className="text-xs text-gray-500 dark:text-slate-400 flex items-center gap-1">
                <MapPin size={13} className="text-rose-500 shrink-0" /> {listing.address}
              </p>

              <div className="flex items-baseline gap-2 pt-2 border-t border-gray-100 dark:border-slate-800 flex-wrap">
                <span className="text-2xl font-black text-rose-600 dark:text-rose-455 font-sans">
                  {listing.rawPrice ? listing.rawPrice.replace('Giá:', '').trim() : `${listing.price} ${listing.type === 'sell' ? 'Tỷ VNĐ' : 'Triệu/tháng'}`}
                </span>
                {listing.area > 0 && listing.price > 0 && (
                  <span className="text-xs font-mono text-gray-400">
                    (~ {Math.round(listing.price * 1000 / listing.area)} Triệu / m²)
                  </span>
                )}
                {listing.full_link && (
                  <a
                    href={listing.full_link}
                    target="_blank"
                    rel="noreferrer"
                    className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline bg-emerald-50 dark:bg-emerald-950/40 px-2 py-1 rounded-md"
                  >
                    Xem bài gốc <ExternalLink size={12} />
                  </a>
                )}
              </div>
            </div>

            {/* Spec items list */}
            <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-xs font-semibold text-gray-500 dark:text-slate-400 border-t border-b border-gray-100 dark:border-slate-800 py-3.5" id="specs-list">
              <div className="flex justify-between items-baseline">
                <span>Diện tích:</span>
                <strong className="text-gray-800 dark:text-slate-205">{listing.area} m²</strong>
              </div>
              <div className="flex justify-between items-baseline">
                <span>Mặt tiền chính:</span>
                <strong className="text-gray-800 dark:text-slate-205">{listing.frontage ? 'Mặt phố' : 'Trong hẻm'}</strong>
              </div>
              {listing.bedrooms && (
                <div className="flex justify-between items-baseline">
                  <span>Phòng ngủ:</span>
                  <strong className="text-gray-800 dark:text-slate-205">{listing.bedrooms} PN</strong>
                </div>
              )}
              {listing.bathrooms && (
                <div className="flex justify-between items-baseline">
                  <span>Vệ sinh:</span>
                  <strong className="text-gray-800 dark:text-slate-205">{listing.bathrooms} WC</strong>
                </div>
              )}
              <div className="flex justify-between items-baseline col-span-2">
                <span>Pháp lý sở hữu:</span>
                <strong className="text-gray-800 dark:text-slate-205">{listing.legal}</strong>
              </div>
              {listing.direction && (
                <div className="flex justify-between items-baseline col-span-2">
                  <span>Hướng tài sản:</span>
                  <strong className="text-gray-800 dark:text-slate-205">{listing.direction}</strong>
                </div>
              )}
            </div>

            {/* Structural Description */}
            <div className="space-y-1.5 text-xs">
              <h4 className="font-extrabold text-gray-700 dark:text-slate-250 uppercase tracking-wider text-[10px]">Mô Tả Chi Tiết</h4>
              <p className="text-gray-500 dark:text-slate-350 leading-relaxed font-semibold max-h-[140px] overflow-y-auto pr-1">
                {listing.description}
              </p>
            </div>

            {/* Broker Agent profile + Direct triggers */}
            <div className="bg-gray-50 dark:bg-slate-850 border border-gray-150 dark:border-slate-800 rounded-2xl p-4 space-y-4" id="agent-contact-block">
              <div className="flex items-center gap-3">
                <img src={listing.agent.avatar} alt="" className="w-10 h-10 rounded-full object-cover shrink-0" />
                <div>
                  <strong className="font-extrabold text-xs text-gray-800 dark:text-slate-200 block">{listing.agent.name}</strong>
                  <span className="text-[10px] text-gray-400 block pb-0.5">Môi giới chuyển nhượng khu vực</span>
                  <div className="flex items-center gap-0.5 text-[9px] text-amber-600 font-bold bg-amber-50 rounded w-fit px-1">
                    <Star size={9} className="fill-amber-600" /> {listing.agent.rating}
                  </div>
                </div>
              </div>

              {/* Action buttons list */}
              <div className="grid grid-cols-2 gap-2 text-xs font-bold font-mono">
                <button
                  onClick={handleStartConsulting}
                  className="bg-emerald-600 hover:bg-emerald-505 text-white py-2 px-3 rounded-xl flex items-center justify-center gap-1 shadow-md cursor-pointer transition-all active:scale-95 text-[11px]"
                >
                  <MessageSquare size={13} />
                  Nhắn tin AI
                </button>
                <a
                  href={`tel:${listing.agent.phone.replace(/\s+/g, '')}`}
                  className="bg-slate-900 border border-slate-700 text-white rounded-xl py-2 px-3 flex items-center justify-center gap-1 hover:opacity-90 transition-all active:scale-95 text-[11px]"
                >
                  <Phone size={13} />
                  Gọi: {listing.agent.phone}
                </a>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
