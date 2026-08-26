import React, { useState } from 'react';
import { FileText, ArrowLeft, Eye, Calendar, UserCheck, Sparkles, AlertCircle, Share2, Compass, MessageSquare } from 'lucide-react';
import { mockNews } from '../data/mockData';
import { NewsPost } from '../types';

interface NewsTabProps {
  activePostId: string | null;
  setActivePostId: (postId: string | null) => void;
}

export default function NewsTab({
  activePostId,
  setActivePostId
}: NewsTabProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  // Find current active post
  const activePost = activePostId ? mockNews.find(p => p.id === activePostId) : null;

  // Filter posts based on category
  const filteredNews = selectedCategory === 'all' 
    ? mockNews 
    : mockNews.filter(post => post.category === selectedCategory);

  const categories = [
    { id: 'all', label: 'Tất cả bài viết' },
    { id: 'Thị trường', label: 'Báo cáo Thị trường' },
    { id: 'Đầu tư', label: 'Cẩm nang Đầu tư' },
    { id: 'Pháp lý', label: 'Kiến thức Pháp lý' },
    { id: 'Kinh nghiệm', label: 'Mẹo giao dịch' }
  ];

  return (
    <div className="space-y-8 pb-16" id="news-tab-container">
      
      {/* A. EDITORIAL DETAIL VIEW */}
      {activePost ? (
        <article className="max-w-3xl mx-auto bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6" id="news-detail-board">
          
          {/* Back button */}
          <button
            onClick={() => setActivePostId(null)}
            className="flex items-center gap-1 text-xs font-bold text-emerald-600 hover:opacity-80 cursor-pointer"
          >
            <ArrowLeft size={14} /> Quay về danh mục tin tức
          </button>

          {/* Featured Image */}
          <div className="h-64 sm:h-80 w-full rounded-xl overflow-hidden relative shadow-md">
            <img 
              src={activePost.image} 
              alt={activePost.title} 
              className="w-full h-full object-cover" 
              referrerPolicy="no-referrer"
            />
            <span className="absolute top-4 left-4 bg-emerald-600 text-white text-[10px] font-black tracking-wide uppercase px-3 py-1 rounded-full">
              {activePost.category}
            </span>
          </div>

          <div className="space-y-4">
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white leading-tight">
              {activePost.title}
            </h1>

            {/* Post meta indicators */}
            <div className="flex flex-wrap gap-4 items-center text-[11px] text-gray-400 border-b border-gray-100 dark:border-slate-850 pb-4 font-mono">
              <span className="flex items-center gap-1 font-sans font-bold text-gray-600 dark:text-slate-350">
                <UserCheck size={12} className="text-emerald-500" /> Tác giả: {activePost.author}
              </span>
              <span className="flex items-center gap-1">
                <Calendar size={12} /> {activePost.date}
              </span>
              <span className="flex items-center gap-1">
                <Eye size={12} /> {activePost.views} lượt xem
              </span>
            </div>
          </div>

          {/* Main rich text content */}
          <div className="text-xs sm:text-sm text-gray-700 dark:text-slate-300 leading-relaxed font-semibold space-y-4" id="news-readable-body">
            <p className="bg-gray-50/50 dark:bg-slate-850 dark:text-slate-300 border-l-4 border-emerald-500 p-4 rounded-r-xl italic leading-relaxed text-gray-600 font-medium font-sans">
              "{activePost.summary}"
            </p>
            
            {/* Split paragraphs to make reading elegant */}
            {activePost.content.split('. ').map((sentence, idx) => {
              if (sentence.trim() === '') return null;
              return (
                <p key={idx} className="pb-1 leading-relaxed">
                  {sentence}.{idx % 3 === 2 ? <br /> : null}
                </p>
              );
            })}
          </div>

          {/* Social elements */}
          <div className="pt-6 border-t border-gray-100 dark:border-slate-800 flex justify-between items-center text-xs text-gray-400 flex-wrap gap-3">
            <span className="flex items-center gap-1 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 px-3 py-1.5 rounded-lg font-bold">
              <Sparkles size={12} className="animate-pulse" /> Đã tối ưu SEO sitemap và Schema BĐS Quốc Tế
            </span>
            <button 
              onClick={() => alert(`Đã sao chép liên kết bài viết: ${window.location.origin}/nha-dat-ban/${activePost.id}`)}
              className="flex items-center gap-1 text-slate-600 hover:text-emerald-600 font-bold bg-gray-50 p-1.5 rounded-lg border border-gray-150 cursor-pointer shadow-xs"
            >
              <Share2 size={12} /> Chia sẻ liên kết
            </button>
          </div>

        </article>
      ) : (
        /* B. ARTICLES CATEGORIES DISPLAY GRID */
        <div className="space-y-6" id="news-catalog">
          
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white flex items-center gap-2">
              <FileText size={28} className="text-emerald-600" />
              Tổng Hợp Bản Tin Thẩm Định & Pháp Lý 2026
            </h1>
            <p className="text-gray-500 dark:text-slate-400 text-xs sm:text-sm">
              Theo dõi biến động dòng tiền, sự kiện quy hoạch hạ tầng giao thông và kinh nghiệm thẩm ván từ ValuEstate.
            </p>
          </div>

          {/* Categories select options list */}
          <div className="flex bg-gray-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold w-fit gap-1 overflow-x-auto max-w-full">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-lg shrink-0 transition-all ${
                  selectedCategory === cat.id 
                    ? 'bg-emerald-600 text-white shadow-xs' 
                    : 'text-gray-500 hover:text-gray-850 dark:text-slate-400'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Grid listing */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="news-cards-flow">
            {filteredNews.map((post) => (
              <article
                key={post.id}
                onClick={() => setActivePostId(post.id)}
                className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-xl overflow-hidden cursor-pointer shadow-xs hover:shadow-md transition-all flex flex-col group"
              >
                <div className="h-44 overflow-hidden relative bg-slate-100">
                  <img 
                    src={post.image} 
                    alt={post.title} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                    referrerPolicy="no-referrer"
                  />
                  <span className="absolute top-3 left-3 bg-slate-900/90 text-[10px] font-black text-white px-2.5 py-0.5 rounded-md uppercase">
                    {post.category}
                  </span>
                </div>
                
                <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-sm text-gray-900 dark:text-white line-clamp-2 leading-snug group-hover:text-emerald-600 transition-colors">
                      {post.title}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {post.summary}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-gray-400 pt-2 border-t border-gray-50 dark:border-slate-850 font-mono">
                    <span className="font-sans font-bold text-gray-700 dark:text-slate-350">{post.author.split(' - ')[0]}</span>
                    <span>{post.date}</span>
                  </div>
                </div>

              </article>
            ))}
          </div>

        </div>
      )}

    </div>
  );
}
