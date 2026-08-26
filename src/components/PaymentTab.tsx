import React, { useState } from 'react';
import { CreditCard, CheckCheck, Landmark, Sparkles, Receipt, X, ArrowUpRight, DollarSign, RefreshCw, Smartphone } from 'lucide-react';

interface Invoice {
  id: string;
  packageName: string;
  payoutMethod: 'VNPay' | 'MoMo' | 'ZaloPay' | 'Stripe';
  amount: string;
  date: string;
  status: 'Thành công' | 'Chờ nộp';
}

export default function PaymentTab() {
  const [selectedTier, setSelectedTier] = useState<{ name: string; price: string; features: string[] } | null>(null);
  const [payMethod, setPayMethod] = useState<'VNPay' | 'MoMo' | 'ZaloPay' | 'Stripe'>('VNPay');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [paySuccess, setPaySuccess] = useState<boolean>(false);
  const [receipt, setReceipt] = useState<Invoice | null>(null);
  
  // Historical receipts history
  const [invoices, setInvoices] = useState<Invoice[]>([
    { id: 'INV-10950', packageName: 'Gói Pro Broker (Tháng 5)', payoutMethod: 'MoMo', amount: '499,000 đ', date: '2026-05-10', status: 'Thành công' },
    { id: 'INV-09845', packageName: 'Ký gửi VIP Single Boost', payoutMethod: 'Stripe', amount: '150,000 đ', date: '2026-05-02', status: 'Thành công' }
  ]);

  const pricingTiers = [
    {
      name: 'Standard (Cơ bản)',
      price: '199,000 đ',
      period: '/ tháng',
      description: 'Phù hợp cho khách hàng đơn lẻ khảo sát bán nhà riêng.',
      features: [
        'Thực hiện 10 lượt Định giá AI / tháng',
        'Đăng tải 3 tài sản lên Bản Đồ',
        'Tự động chèn Watermark bảo mật',
        'Tích hợp 5 lượt AI viết tiêu đề quảng cáo'
      ],
      isPopular: false,
      color: 'border-gray-200'
    },
    {
      name: 'Agent Pro chuyên nghiệp',
      price: '499,000 đ',
      period: '/ tháng',
      description: 'Gói vàng tối ưu nhất cho nhà môi giới độc lập tự do.',
      features: [
        'Vô hạn số lần Định giá AI',
        'Đăng ký gửi 25 tài sản đồng thời',
        'Thực hiện 5 tin đăng Gói VIP nổi bật',
        'Không giới hạn AI viết nội dung mô tả',
        'Đường ống CRM quản lý 50 khách hàng'
      ],
      isPopular: true,
      color: 'border-emerald-500 ring-2 ring-emerald-500/20'
    },
    {
      name: 'Enterprise doanh nghiệp',
      price: '1,490,000 đ',
      period: '/ tháng',
      description: 'Khối công cụ dữ liệu vĩ mô và hỗ trợ phân nhóm.',
      features: [
        'Tất cả quyền năng của gói Broker Pro',
        'Trực xuất báo cáo định giá PDF có chữ ký số',
        'Phân quyền 10 tài khoản nhân viên',
        'Biểu đồ thống kê chuyên sâu 2026',
        'CRM Leads đồng bộ Socket tự động'
      ],
      isPopular: false,
      color: 'border-gray-200'
    }
  ];

  const handleCheckoutProcess = () => {
    if (!selectedTier) return;
    setIsProcessing(true);

    setTimeout(() => {
      const newInvoice: Invoice = {
        id: `INV-${Math.floor(10000 + Math.random() * 90000)}`,
        packageName: selectedTier.name,
        payoutMethod: payMethod,
        amount: selectedTier.price,
        date: new Date().toISOString().split('T')[0],
        status: 'Thành công'
      };

      setReceipt(newInvoice);
      setInvoices(prev => [newInvoice, ...prev]);
      setIsProcessing(false);
      setPaySuccess(true);
    }, 1500);
  };

  const closeCheckout = () => {
    setSelectedTier(null);
    setPaySuccess(false);
    setReceipt(null);
  };

  return (
    <div className="space-y-8 pb-16" id="payment-tab-container">
      
      {/* Title block */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white flex items-center gap-2">
          <CreditCard size={28} className="text-emerald-600" />
          Kích Hoạt Gói Môi Giới VIP & Đồng Bộ Hóa AI
        </h1>
        <p className="text-gray-500 dark:text-slate-400 text-xs sm:text-sm">
          Nâng cấp tài khoản để sử dụng không giới hạn các lượt định giá vĩ mô Gemini AI, viết tin rao bán và kích hoạt Pipeline CRM leads khách hàng.
        </p>
      </div>

      {/* Grid plans */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6" id="pricing-tiers-grid">
        {pricingTiers.map((tier, idx) => (
          <div
            key={idx}
            className={`bg-white dark:bg-slate-900 rounded-2xl p-5 border flex flex-col justify-between shadow-xs transition-transform hover:-translate-y-1 ${tier.color}`}
          >
            <div className="space-y-4">
              {tier.isPopular && (
                <span className="inline-block bg-emerald-500 text-white text-[9px] font-black tracking-widest uppercase px-2.5 py-0.5 rounded-full select-none">
                  KHUYÊN DÙNG
                </span>
              )}
              
              <div className="space-y-1">
                <h3 className="font-extrabold text-sm text-gray-800 dark:text-slate-100">{tier.name}</h3>
                <p className="text-gray-400 dark:text-slate-350 text-[11px] leading-relaxed">{tier.description}</p>
              </div>

              {/* Price row */}
              <div className="flex items-baseline">
                <span className="text-2xl font-black text-gray-900 dark:text-white">{tier.price}</span>
                <span className="text-gray-400 text-xs font-semibold ml-1">{tier.period}</span>
              </div>

              {/* Features checklists */}
              <ul className="space-y-2 border-t border-gray-100 dark:border-slate-800 pt-3 text-xs leading-relaxed font-semibold text-gray-650 dark:text-slate-300">
                {tier.features.map((feat, fidx) => (
                  <li key={fidx} className="flex items-center gap-2">
                    <CheckCheck size={14} className="text-emerald-500 shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              onClick={() => setSelectedTier(tier)}
              className={`w-full py-2.5 rounded-xl cursor-pointer font-bold text-xs mt-6 transition-all shadow-xs ${
                tier.isPopular
                  ? 'bg-emerald-600 hover:bg-emerald-505 text-white'
                  : 'bg-gray-50 border border-gray-250 hover:bg-gray-100 text-gray-800 dark:bg-slate-800 dark:border-slate-700 dark:text-white'
              }`}
            >
              Nâng cấp ngay
            </button>
          </div>
        ))}
      </section>

      {/* Historical receipts and invoices table */}
      <section className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 p-5 rounded-2xl shadow-xs space-y-4" id="invoice-history">
        <h3 className="font-extrabold text-xs text-gray-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
          <Receipt size={15} className="text-emerald-600" />
          Lịch sử hóa Đơn thanh toán & VAT
        </h3>
        
        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 dark:border-slate-800 text-gray-400 font-bold">
                <th className="py-2.5 pr-2">Số Hóa đơn</th>
                <th className="py-2.5 pr-2">Tên Gói nâng cấp</th>
                <th className="py-2.5 pr-2">Cổng thanh toán</th>
                <th className="py-2.5 pr-2">Ngày giao dịch</th>
                <th className="py-2.5 pr-2 text-right">Tổng thực nộp</th>
                <th className="py-2.5 text-right">Tình trạng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-slate-800/40 font-medium">
              {invoices.map((inv, idx) => (
                <tr key={idx} className="text-gray-600 dark:text-slate-350">
                  <td className="py-3 pr-2 font-mono text-emerald-600 dark:text-emerald-450 font-bold">{inv.id}</td>
                  <td className="py-3 pr-2 font-bold">{inv.packageName}</td>
                  <td className="py-3 pr-2">{inv.payoutMethod}</td>
                  <td className="py-3 pr-2 font-mono">{inv.date}</td>
                  <td className="py-3 pr-2 text-right font-black text-rose-600 dark:text-rose-450">{inv.amount}</td>
                  <td className="py-3 text-right">
                    <span className="bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded text-[10px]">
                      {inv.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* C. INTERACTIVE CHECKOUT GATEWAY MODAL (SIMULATED PAYMENTS) */}
      {selectedTier && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-2xl w-full max-w-md overflow-hidden relative shadow-2xl space-y-4 p-5 sm:p-6" id="checkout-modal-layout">
            
            {/* Modal Heading */}
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-1.5 font-extrabold text-sm text-gray-800 dark:text-white uppercase tracking-wider">
                <Sparkles size={16} className="text-emerald-600" />
                <span>Thanh Toán Hoá Đơn</span>
              </div>
              <button 
                onClick={closeCheckout}
                className="p-1 text-gray-400 hover:bg-gray-150 dark:hover:bg-slate-800 rounded-full cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* If Payment Successful overlay */}
            {paySuccess ? (
              <div className="text-center py-6 space-y-4 flex flex-col items-center" id="payment-success-screen">
                <div className="p-4 bg-emerald-500/10 text-emerald-600 rounded-full">
                  <CheckCheck size={40} className="animate-bounce" />
                </div>
                <div className="space-y-1.5">
                  <h4 className="font-extrabold text-gray-900 dark:text-white">Giao Dịch Thành Công!</h4>
                  <p className="text-[11px] text-gray-400 max-w-xs font-semibold">
                    Hóa đơn mua gói {receipt?.packageName} mã {receipt?.id} đã được đối soát thành công qua cổng thanh toán {receipt?.payoutMethod}. Trạng thái tài khoản của bạn đã được nâng cấp lên hạng VIP tương ứng.
                  </p>
                </div>
                <button
                  onClick={closeCheckout}
                  className="bg-emerald-600 hover:bg-emerald-505 font-bold text-xs py-2 px-5 rounded-lg text-white"
                >
                  Bắt Đầu Sử Dụng
                </button>
              </div>
            ) : (
              /* Regular checkout steps */
              <div className="space-y-4 text-xs" id="checkout-gateway-form">
                
                {/* Package Recap banner */}
                <div className="bg-gray-50 dark:bg-slate-800 p-3.5 rounded-xl flex justify-between items-center leading-relaxed">
                  <div>
                    <strong className="font-bold text-gray-800 dark:text-slate-100 text-xs">{selectedTier.name}</strong>
                    <p className="text-[10px] text-gray-400">Thời hạn sử dụng: 30 ngày (Giao dịch tự động)</p>
                  </div>
                  <span className="text-rose-600 dark:text-rose-455 font-black text-sm">{selectedTier.price}</span>
                </div>

                {/* Gateway Methods Grid */}
                <div className="space-y-2">
                  <span className="block font-bold text-gray-500 uppercase text-[10px] tracking-wider">Chọn cổng thanh toán</span>
                  
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'VNPay', label: 'Cổng VNPAY-QR', desc: 'Sử dụng QR Internet Banking' },
                      { id: 'MoMo', label: 'Ví MoMo', desc: 'Thanh toán ví Momo điện tử' },
                      { id: 'ZaloPay', label: 'Ví ZaloPay', desc: 'Thực nộp qua ví ZaloPay' },
                      { id: 'Stripe', label: 'Thẻ Quốc tế', desc: 'Visa/MasterCard qua Stripe' }
                    ].map((method) => (
                      <div
                        key={method.id}
                        onClick={() => setPayMethod(method.id as any)}
                        className={`p-3 rounded-xl border cursor-pointer select-none transition-all ${
                          payMethod === method.id 
                            ? 'border-emerald-600 bg-emerald-50/50 dark:border-slate-500' 
                            : 'border-gray-200 hover:border-gray-300 dark:border-slate-850'
                        }`}
                      >
                        <strong className="block font-bold text-gray-800 dark:text-slate-205">{method.label}</strong>
                        <span className="text-[9px] text-gray-400 mt-0.5 block leading-tight">{method.desc}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Simulated payment instructions or QR mock */}
                <div className="border border-dashed border-gray-205 dark:border-slate-755 rounded-xl p-4 text-center space-y-2 flex flex-col items-center bg-gray-50/50 dark:bg-slate-850">
                  {payMethod === 'VNPay' || payMethod === 'MoMo' || payMethod === 'ZaloPay' ? (
                    <>
                      <Smartphone size={28} className="text-emerald-600" />
                      <div className="space-y-0.5">
                        <strong className="block font-bold text-gray-700 dark:text-slate-250 leading-tight">Quét mã QR thanh toán nhanh</strong>
                        <p className="text-[10px] text-gray-400">Mở ứng dụng hoặc ứng dụng ngân hàng quét mã mock của ValuEstate.</p>
                      </div>
                      
                      {/* Fake code styling representing QR */}
                      <div className="w-24 h-24 bg-slate-900 border border-slate-705 p-1 rounded-lg flex items-center justify-center relative overflow-hidden">
                        <div className="grid grid-cols-4 gap-1.5 w-full h-full opacity-65">
                          {Array.from({ length: 16 }).map((_, i) => (
                            <div key={i} className={`w-3.5 h-3.5 ${i % 3 === 0 ? 'bg-white' : i % 5 === 2 ? 'bg-emerald-400' : 'bg-transparent'}`}></div>
                          ))}
                        </div>
                        <div className="absolute inset-1 border border-dashed border-emerald-500 rounded animate-ping"></div>
                      </div>
                    </>
                  ) : (
                    <>
                      <CreditCard size={28} className="text-indigo-650 text-emerald-600" />
                      <div className="space-y-1 text-left w-full">
                        <label className="block text-[10px] font-bold text-gray-400 uppercase">Thông tin thẻ tín dụng quốc tế</label>
                        <input
                          type="text"
                          placeholder="4242 •••• •••• 4242"
                          className="w-full py-2 px-3 border border-gray-200 dark:border-slate-700 bg-white rounded-lg outline-none font-semibold text-xs text-gray-700"
                        />
                      </div>
                    </>
                  )}
                </div>

                {/* Submit simulated checkout */}
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handleCheckoutProcess}
                  className="w-full bg-emerald-650 hover:bg-emerald-600 text-white font-bold py-3 rounded-xl cursor-pointer shadow-lg disabled:opacity-45 flex items-center justify-center gap-1.5 transition-all active:scale-95 text-xs"
                >
                  {isProcessing ? <RefreshCw className="animate-spin" size={13} /> : <CheckCheck size={13} />}
                  {isProcessing ? 'Đang thực hiện giao dịch ví...' : 'Xác nhận Đã chuyển tiền thành công'}
                </button>

              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
