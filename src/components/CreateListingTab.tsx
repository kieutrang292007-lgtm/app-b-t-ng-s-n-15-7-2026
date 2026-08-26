import React, { useState } from 'react';
import { UploadCloud, FileText, Sparkles, AlertCircle, CheckCircle2, ChevronRight, CornerDownRight, RefreshCw } from 'lucide-react';
import { PropertyCategory, PropertyType } from '../types';

export default function CreateListingTab() {
  // Listing Form properties
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [type, setType] = useState<PropertyType>('sell');
  const [category, setCategory] = useState<PropertyCategory>('chung_cu');
  const [price, setPrice] = useState<number>(3.5);
  const [area, setArea] = useState<number>(75);
  const [bedrooms, setBedrooms] = useState<number>(2);
  const [bathrooms, setBathrooms] = useState<number>(2);
  const [province, setProvince] = useState<string>('Hồ Chí Minh');
  const [district, setDistrict] = useState<string>('Quận Phú Nhuận');
  const [address, setAddress] = useState<string>('Phan Xích Long');
  const [notes, setNotes] = useState<string>('');

  // S3 / mock drag-and-drop photos upload
  const [selectedPhotos, setSelectedPhotos] = useState<{ name: string; size: string; preview: string }[]>([]);
  const [dragActive, setDragActive] = useState<boolean>(false);

  // States
  const [isGeneratingAi, setIsGeneratingAi] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitSuccess, setSubmitSuccess] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const list = Array.from(e.target.files).map((file: File) => ({
        name: file.name,
        size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
        preview: URL.createObjectURL(file)
      }));
      setSelectedPhotos(prev => [...prev, ...list]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const list = Array.from(e.dataTransfer.files).map((file: File) => ({
        name: file.name,
        size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
        preview: URL.createObjectURL(file)
      }));
      setSelectedPhotos(prev => [...prev, ...list]);
    }
  };

  const removePhoto = (idx: number) => {
    setSelectedPhotos(prev => prev.filter((_, i) => i !== idx));
  };

  // Launch Gemini AI title/description generator
  const handleAiCopywrite = async () => {
    setIsGeneratingAi(true);
    setApiError(null);
    try {
      const response = await fetch('/api/gemini/copywriter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: category === 'chung_cu' ? 'Căn hộ chung cư' : category === 'nha_pho' ? 'Nhà riêng phố cổ' : category === 'dat_nen' ? 'Đất nền phân lô' : 'Biệt thự sân vườn',
          address,
          district,
          province,
          area,
          bedrooms,
          bathrooms,
          notes: notes || 'yên tĩnh, gió mát mẻ, hạ tầng đường nhựa ô tô đỗ sẵn, gần siêu thị và trục giao thông chính'
        })
      });
      const data = await response.json();
      if (response.ok && !data.error) {
        setTitle(data.title || '');
        setDescription(data.description || '');
      } else {
        setApiError(data.error || 'Dịch vụ Copywrite AI đang bận. Đã kích hoạt bản thảo tự động.');
        // Default backup prompt text inside form
        setTitle(`🔥 Cực Đỏ! Cần bán Gấp Bất Động Sản vị trí Vàng tại ${district} - ${area}m²`);
        setDescription(`🏡 CHẤT LƯỢNG ƯU VIỆT - PHÁP LÝ AN TÂM:\n- Tọa lạc tại địa bàn ${address}, ${district}, ${province} sầm uất.\n- Diện tích sử dụng thoải mái: ${area}m² với ${bedrooms} phòng ngủ, ${bathrooms} phòng vệ sinh rộng rãi.\n- Tiện ích lân cận: đầy đủ trường học, quán ăn xá sầm uất.\n- Thích hợp cả đầu tư mua giữ tiền lâu dài hoặc về định cư an lành ngay đón tết.`);
      }
    } catch (err: any) {
      setApiError('Không thể kết nối đến AI Copywriter: ' + err.message);
    } finally {
      setIsGeneratingAi(false);
    }
  };

  // Compose Submission Trigger
  const handleComposeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate broker watermark queue
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitSuccess(true);
    }, 1500);
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setType('sell');
    setCategory('chung_cu');
    setPrice(3.5);
    setArea(75);
    setBedrooms(2);
    setBathrooms(2);
    setNotes('');
    setSelectedPhotos([]);
    setSubmitSuccess(false);
    setApiError(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16" id="create-listing-tab-container">
      
      {/* Tab Header description */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white flex items-center gap-2">
          <Sparkles size={28} className="text-emerald-600 animate-pulse" />
          Ký Gửi & Đăng Tin BĐS Cao Cấp
        </h1>
        <p className="text-gray-500 dark:text-slate-400 text-xs sm:text-sm">
          Phần quyền ký gửi dành riêng cho thành viên đã xác thực. Tin đăng của bạn sẽ tự động nén kích thước, chèn Watermark bản quyền và đưa vào hàng đợi phê duyệt của Admin.
        </p>
      </div>

      {apiError && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 p-3.5 rounded-xl text-xs flex items-center gap-2">
          <AlertCircle size={16} />
          <span>Lưu ý hệ thống: {apiError}. Bộ nhớ đệm tự động đã điền biểu mẫu dự khuyết.</span>
        </div>
      )}

      {/* A. SUCCESSFUL MODAL POPUP PREVIEW */}
      {submitSuccess ? (
        <div className="bg-white dark:bg-slate-900 border border-emerald-100 dark:border-slate-800 rounded-3xl p-8 text-center space-y-6 shadow-xl flex flex-col items-center justify-center py-12" id="success-message">
          <div className="p-4 bg-emerald-500/10 text-emerald-600 rounded-full">
            <CheckCircle2 size={48} />
          </div>
          <div className="space-y-2 max-w-md">
            <h3 className="text-xl font-extrabold text-gray-900 dark:text-white">Gửi Tin Thành Công & Chờ Phê Duyệt!</h3>
            <p className="text-gray-500 dark:text-slate-350 text-xs leading-relaxed font-semibold">
              Hệ thống đã tự động lưu trữ tài sản, chèn watermark bảo mật và chuyển tiếp tới hàng đợi quản lý ký gửi của Quản Trị Viên (Admin) theo quy tắc của sàn ValuEstate. Bản tin sẽ hoạt động trong vòng 10-15 phút sau khi duyệt.
            </p>
          </div>
          <button
            onClick={resetForm}
            className="bg-emerald-650 hover:bg-emerald-600 bg-emerald-650 text-white font-bold text-xs py-3 px-6 rounded-xl cursor-pointer"
          >
            Đăng Ký Gửi Sản Phẩm Mới
          </button>
        </div>
      ) : (
        /* B. CORE REGULAR COMPOSING FORM */
        <form onSubmit={handleComposeSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-8" id="listing-composer-form">
          
          {/* Main Composing board (8 columns) */}
          <div className="md:col-span-8 bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-gray-150 dark:border-slate-800/80 shadow-xs space-y-5">
            
            <h3 className="font-extrabold text-sm text-gray-800 dark:text-white uppercase tracking-wider pb-2 border-b border-gray-100 dark:border-slate-800 flex items-center gap-1.5">
              <FileText size={16} className="text-emerald-600" />
              Chi tiết bài tin đàm toán quảng bá
            </h3>

            {/* AI Copywriter trigger block */}
            <div className="bg-gradient-to-r from-emerald-500/5 to-teal-500/5 border border-emerald-600/10 rounded-xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <h4 className="text-xs font-black text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 uppercase">
                    <Sparkles size={14} className="animate-pulse" />
                    Trình Biên Soạn Nội Dung AI (Copywriter)
                  </h4>
                  <p className="text-[10.5px] text-gray-400 dark:text-slate-350 leading-relaxed font-semibold">
                    Đã điền các thông tin vị trí và đặc tả ở góc phải? Bấm nút để AI tự động soạn bài quảng cáo bất động sản giật tít, hấp dẫn cực chuẩn kích thích người đọc.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAiCopywrite}
                  disabled={isGeneratingAi}
                  className="bg-emerald-600 dark:bg-emerald-500 text-white font-bold text-[10.5px] py-2 px-3.5 rounded-lg flex items-center gap-1.5 shrink-0 hover:opacity-90 transition-all select-none cursor-pointer"
                >
                  {isGeneratingAi ? <RefreshCw size={12} className="animate-spin" /> : <Sparkles size={12} />}
                  Viết Bằng AI
                </button>
              </div>

              {/* Optional hints box for AI Writer to be smarter */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-gray-450 tracking-wider">Ghi chú bổ sung cho AI (không bắt buộc)</label>
                <input
                  type="text"
                  placeholder="Ví dụ: hướng mát mẻ, ô tô đi được đường nhựa, cách bệnh viện 2km..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full text-[11px] bg-white dark:bg-slate-850 border border-gray-200 dark:border-slate-800 py-1.5 px-3 rounded-lg outline-none font-semibold text-gray-650"
                />
              </div>
            </div>

            {/* Title field */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-650 dark:text-slate-300">Tiêu đề tin đăng (Hút tỷ lệ bấm)</label>
              <input
                type="text"
                required
                placeholder="Nhập tiêu đề hoặc bấm Viết Bằng AI ở trên"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full py-2.5 px-3 border border-gray-205 dark:border-slate-750 dark:bg-slate-850 rounded-xl outline-none focus:ring-1 focus:ring-emerald-500 text-xs font-extrabold text-gray-800 dark:text-slate-100 placeholder-gray-400"
              />
            </div>

            {/* Description field */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-655 dark:text-slate-300">Nội dung quảng bá sản phẩm chi tiết</label>
              <textarea
                required
                rows={7}
                placeholder="Nêu rõ mô tả cấu trúc, ưu nhược điểm lân cận, pháp lý, tiện ích dùng chung..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full py-2.5 px-3 border border-gray-205 dark:border-slate-755 dark:bg-slate-850 rounded-xl outline-none focus:ring-1 focus:ring-emerald-500 text-xs leading-relaxed font-semibold placeholder-gray-400 text-gray-700 dark:text-slate-200"
              />
            </div>

            {/* Watermarked drag and drop images section (Section 8 of the PDF requirements) */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold text-gray-655 dark:text-slate-300">Album hình ảnh thực tế (Tự động chèn Watermark)</label>
              
              {/* Drag Area */}
              <div 
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center ${
                  dragActive 
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20' 
                    : 'border-gray-250 hover:border-gray-350 dark:border-slate-750'
                }`}
              >
                <input
                  type="file"
                  multiple
                  id="com-file-uploader"
                  className="hidden"
                  onChange={handlePhotoSelect}
                  accept="image/*"
                />
                <label htmlFor="com-file-uploader" className="cursor-pointer space-y-2 flex flex-col items-center">
                  <UploadCloud size={36} className="text-gray-400 hover:text-emerald-505" />
                  <p className="text-xs font-extrabold text-gray-700 dark:text-slate-200">Kéo & Thả hoặc Nhấn để tải ảnh lên</p>
                  <p className="text-[10px] text-gray-400 font-medium">Hỗ trợ các tệp ảnh JPG, PNG với kích thước dưới 10MB</p>
                </label>
              </div>

              {/* Uploaded files queue */}
              {selectedPhotos.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2" id="uploaded-thumbnails">
                  {selectedPhotos.map((photo, idx) => (
                    <div key={idx} className="relative aspect-video rounded-lg overflow-hidden border border-gray-150 dark:border-slate-800 shadow-sm group">
                      <img src={photo.preview} alt="" className="w-full h-full object-cover" />
                      
                      {/* Watermark badge mock */}
                      <span className="absolute bottom-1 left-1 bg-slate-900/70 text-[7px] text-emerald-300 tracking-wider px-1 rounded uppercase select-none">
                        ValuEstate Watermark
                      </span>

                      <button
                        type="button"
                        onClick={() => removePhoto(idx)}
                        className="absolute top-1 right-1 w-5 h-5 bg-black/60 text-white rounded-full text-[10px] leading-neutral flex items-center justify-center cursor-pointer transition-all hover:bg-rose-600"
                        title="Remove photo"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Quick specs sidebar configuration (4 columns) */}
          <div className="md:col-span-4 space-y-5">
            
            {/* Properties config board */}
            <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/80 p-5 rounded-2xl shadow-xs space-y-4">
              <h3 className="font-bold text-xs text-gray-800 dark:text-slate-200 uppercase tracking-wider pb-1.5 border-b border-gray-55 dark:border-slate-800 flex items-center gap-1.5">
                <Sparkles size={14} className="text-emerald-600" /> Đặc tả thông số kỹ thuật
              </h3>

              {/* Transactions togglers */}
              <div className="space-y-1">
                <label className="text-[10.5px] font-bold text-gray-500 uppercase tracking-wide">Phân mục giao dịch</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => { setType('sell'); setPrice(3.5); }}
                    className={`py-1 rounded-lg border font-bold transition-all ${
                      type === 'sell' ? 'border-emerald-600 font-black bg-emerald-50 text-emerald-700 dark:bg-slate-850 dark:text-white' : 'text-gray-500 border-gray-200'
                    }`}
                  >
                    Bán Đứt
                  </button>
                  <button
                    type="button"
                    onClick={() => { setType('rent'); setPrice(15.0); }}
                    className={`py-1 rounded-lg border font-bold transition-all ${
                      type === 'rent' ? 'border-teal-600 font-black bg-teal-50 text-teal-700 dark:bg-slate-850 dark:text-white' : 'text-gray-500 border-gray-200'
                    }`}
                  >
                    Cho Thuê
                  </button>
                </div>
              </div>

              {/* Form Input properties values */}
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-[10.5px] font-bold text-gray-500 uppercase mb-1">Loại công trình</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full py-1.5 px-2.5 border border-gray-200 dark:border-slate-700 dark:bg-slate-800 rounded-lg outline-none font-semibold text-xs text-gray-700 dark:text-slate-200"
                  >
                    <option value="chung_cu">Căn hộ chung cư</option>
                    <option value="nha_pho">Nhà riêng mặt phố</option>
                    <option value="biet_thu">Biệt thự đất vườn</option>
                    <option value="dat_nen">Đất nền phân lô</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10.5px] font-bold text-gray-500 uppercase mb-1">Giá kỳ vọng ({type === 'sell' ? 'Tỷ' : 'Tr/th'})</label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={price}
                      onChange={(e) => setPrice(Number(e.target.value))}
                      className="w-full py-1.5 px-2.5 border border-gray-200 dark:border-slate-700 dark:bg-slate-800 rounded-lg outline-none font-bold text-rose-600 dark:text-rose-455"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-bold text-gray-500 uppercase mb-1">Diện tích (m²)</label>
                    <input
                      type="number"
                      required
                      value={area}
                      onChange={(e) => setArea(Number(e.target.value))}
                      className="w-full py-1.5 px-2.5 border border-gray-200 dark:border-slate-700 dark:bg-slate-800 rounded-lg outline-none font-bold text-emerald-600 dark:text-emerald-455"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10.5px] font-bold text-gray-500 uppercase mb-1">Phòng ngủ</label>
                    <input
                      type="number"
                      value={bedrooms}
                      onChange={(e) => setBedrooms(Number(e.target.value))}
                      className="w-full py-1.5 px-2.5 border border-gray-200 dark:border-slate-700 dark:bg-slate-800 rounded-lg outline-none font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-bold text-gray-500 uppercase mb-1">Phòng vệ sinh</label>
                    <input
                      type="number"
                      value={bathrooms}
                      onChange={(e) => setBathrooms(Number(e.target.value))}
                      className="w-full py-1.5 px-2.5 border border-gray-200 dark:border-slate-700 dark:bg-slate-800 rounded-lg outline-none font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10.5px] font-bold text-gray-500 uppercase mb-1">Tỉnh / Thành phố</label>
                  <select
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    className="w-full py-1.5 px-2.5 border border-gray-200 dark:border-slate-755 dark:bg-slate-800 rounded-lg text-xs"
                  >
                    <option value="Hồ Chí Minh">TP. Hồ Chí Minh</option>
                    <option value="Hà Nội">Hà Nội</option>
                    <option value="Huế">Thừa Thiên Huế</option>
                    <option value="Đà Nẵng">Đà Nẵng</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10.5px] font-bold text-gray-500 uppercase mb-1">Quận / Huyện</label>
                  <input
                    type="text"
                    required
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full py-1.5 px-2.5 border border-gray-200 dark:border-slate-700 dark:bg-slate-800 rounded-lg outline-none font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[10.5px] font-bold text-gray-500 uppercase mb-1">Tên đường, địa chỉ</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full py-1.5 px-2.5 border border-gray-200 dark:border-slate-700 dark:bg-slate-800 rounded-lg outline-none font-semibold"
                  />
                </div>

              </div>
            </div>

            {/* Core Commit Actions and Watermark notes */}
            <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 p-5 rounded-2xl flex flex-col gap-3">
              <p className="text-[10px] text-gray-400 leading-relaxed font-semibold">
                Bằng việc bấm nộp tin ký gửi, bạn cam đoan các thông số và ảnh căn hộ là chính bản quyền hoặc được sự ủy thác ủy quyền thương thảo hợp lệ.
              </p>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-emerald-600 text-white hover:bg-emerald-505 font-bold py-3 rounded-xl shadow-lg hover:shadow-xl cursor-pointer disabled:opacity-40 flex items-center justify-center gap-1.5 transition-all active:scale-95 text-xs"
              >
                {isSubmitting ? <RefreshCw className="animate-spin" size={12} /> : null}
                {isSubmitting ? 'Đang tạo bản ghi ký gửi...' : 'Nộp Ký Gửi Phê Duyệt'}
              </button>
            </div>

          </div>

        </form>
      )}

    </div>
  );
}
