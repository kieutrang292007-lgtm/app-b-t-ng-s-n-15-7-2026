import React, { useState } from 'react';
import { X, Mail, Lock, User, Phone, Award, Building, LogIn, UserPlus, Shield, Check } from 'lucide-react';
import { UserAccount } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: UserAccount) => void;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=faces',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=faces',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=faces',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=faces',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=faces',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop&crop=faces',
];

const DEMO_ACCOUNTS: UserAccount[] = [
  {
    id: 'demo-user',
    name: 'Nguyễn Văn Thành',
    email: 'user@valuestate.vn',
    avatar: PRESET_AVATARS[1],
    role: 'user',
    password: 'password123',
    phoneNumber: '0912345678',
    joinedDate: '2026-01-15'
  },
  {
    id: 'demo-agent',
    name: 'Lê Thị Mai (Chuyên viên)',
    email: 'agent@valuestate.vn',
    avatar: PRESET_AVATARS[0],
    role: 'agent',
    password: 'password123',
    agentLicense: 'CCHN-2026-98765',
    phoneNumber: '0988888888',
    joinedDate: '2025-08-20'
  },
  {
    id: 'demo-company',
    name: 'Đại Việt Land Corp',
    email: 'company@valuestate.vn',
    avatar: PRESET_AVATARS[4],
    role: 'company',
    password: 'password123',
    companyName: 'Công ty Cổ phần Đầu tư Địa ốc Đại Việt',
    phoneNumber: '02839999999',
    joinedDate: '2024-03-10'
  },
  {
    id: 'demo-admin',
    name: 'Quản Trị Viên Hệ Thống',
    email: 'admin@valuestate.vn',
    avatar: PRESET_AVATARS[5],
    role: 'admin',
    password: 'password123',
    phoneNumber: '0909090909',
    joinedDate: '2023-12-01'
  }
];

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  
  // Login form values
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  // Registration form values
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regRole, setRegRole] = useState<'user' | 'agent' | 'company' | 'admin'>('user');
  const [regLicense, setRegLicense] = useState('');
  const [regCompanyName, setRegCompanyName] = useState('');
  const [regAvatar, setRegAvatar] = useState(PRESET_AVATARS[0]);

  // Error / message status
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  // Retrieve accounts database from local storage or bootstrap with demo accounts
  const getRegisteredAccounts = (): UserAccount[] => {
    const local = localStorage.getItem('valuestate_users');
    if (local) {
      try {
        return JSON.parse(local);
      } catch (e) {
        return DEMO_ACCOUNTS;
      }
    } else {
      localStorage.setItem('valuestate_users', JSON.stringify(DEMO_ACCOUNTS));
      return DEMO_ACCOUNTS;
    }
  };

  const saveRegisteredAccounts = (accounts: UserAccount[]) => {
    localStorage.setItem('valuestate_users', JSON.stringify(accounts));
  };

  // Handle standard profile submission login
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!loginEmail || !loginPassword) {
      setErrorMsg('Vui lòng nhập đầy đủ email và mật khẩu.');
      return;
    }

    const accounts = getRegisteredAccounts();
    const matched = accounts.find(
      (acc) => acc.email.toLowerCase() === loginEmail.toLowerCase()
    );

    if (!matched) {
      setErrorMsg('Email đăng nhập không tồn tại trong hệ thống.');
      return;
    }

    // Checking password (accepting matching or fallback to standard demo password check)
    if (loginPassword !== 'password123' && matched.password && matched.password !== loginPassword) {
      setErrorMsg('Mật khẩu không chính xác. Mật khẩu demo mặc định là: password123');
      return;
    }

    // Success login flow
    setSuccessMsg(`Đăng nhập thành công! Chào mừng '${matched.name}' quay trở lại.`);
    setTimeout(() => {
      onAuthSuccess(matched);
      onClose();
    }, 1000);
  };

  // Quick action demo login trigger
  const handleQuickDemoLogin = (demoAcc: UserAccount) => {
    setErrorMsg('');
    setSuccessMsg(`Đăng ký phiên dùng: '${demoAcc.name}' (${demoAcc.role.toUpperCase()})`);
    setTimeout(() => {
      onAuthSuccess(demoAcc);
      onClose();
    }, 800);
  };

  // Sign up form flow
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!regName || !regEmail || !regPassword || !regPhone) {
      setErrorMsg('Vui lòng điền đầy đủ các thông tin bắt buộc.');
      return;
    }

    const accounts = getRegisteredAccounts();
    const alreadyExists = accounts.some(
      (acc) => acc.email.toLowerCase() === regEmail.toLowerCase()
    );

    if (alreadyExists) {
      setErrorMsg('Email đăng ký này đã tồn tại trên ValuEstate.');
      return;
    }

    // Create the account structure
    const newAcc: UserAccount = {
      id: 'user_' + Date.now(),
      name: regName,
      email: regEmail,
      avatar: regAvatar,
      role: regRole,
      password: regPassword,
      phoneNumber: regPhone,
      agentLicense: regRole === 'agent' ? regLicense : undefined,
      companyName: regRole === 'company' ? regCompanyName : undefined,
      joinedDate: new Date().toISOString().split('T')[0]
    };

    const updatedAccounts = [...accounts, newAcc];
    saveRegisteredAccounts(updatedAccounts);

    setSuccessMsg('Đăng ký tài khoản thành công! Đang tự động kết nối chương trình...');
    setTimeout(() => {
      onAuthSuccess(newAcc);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in font-sans">
      
      {/* Modal element frame */}
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl border border-gray-150 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden max-h-[92vh]">
        
        {/* Header decoration */}
        <div className="relative p-5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-lg font-black tracking-tight flex items-center gap-2">
              <Shield size={20} className="text-emerald-250 animate-pulse" />
              CỔNG THÀNH VIÊN VALUESTATE AI
            </h3>
            <p className="text-xs text-emerald-100 font-medium">Định giá bất động sản và đồng bộ dữ liệu bản đồ nhiệt</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-black/10 hover:bg-black/20 text-white transition-all cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab triggers toggles */}
        <div className="grid grid-cols-2 bg-gray-50 dark:bg-slate-950 border-b border-gray-200 dark:border-slate-850 p-1 font-semibold text-xs text-center">
          <button
            type="button"
            onClick={() => {
              setActiveTab('login');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`py-3 transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'login'
                ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 font-bold border-b-2 border-emerald-500'
                : 'text-gray-500 hover:text-gray-800 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <LogIn size={14} />
            <span>ĐĂNG NHẬP</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('register');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`py-3 transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'register'
                ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 font-bold border-b-2 border-emerald-500'
                : 'text-gray-500 hover:text-gray-800 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <UserPlus size={14} />
            <span>ĐĂNG KÝ MỚI</span>
          </button>
        </div>

        {/* Scrollable Modal body content */}
        <div className="p-6 overflow-y-auto space-y-5 scrollbar-thin">
          
          {/* Status logs inside the login frame */}
          {errorMsg && (
            <div className="p-3 text-xs bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 text-red-700 dark:text-red-400 font-medium rounded-xl animate-shake">
              ⚠️ {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="p-3 text-xs bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40 text-emerald-700 dark:text-emerald-405 font-semibold rounded-xl flex items-center gap-1.5 animate-pulse">
              <Check size={14} className="text-emerald-500" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* VIEWPORT TYPE 1: LOGIN FRAME */}
          {activeTab === 'login' && (
            <div className="space-y-4 animate-fade-in">
              <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                
                {/* Email field */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Hộp thư Email <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
                      <Mail size={16} />
                    </span>
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="vd: agent@valuestate.vn"
                      className="w-full pl-9 pr-3 py-2 border border-gray-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-semibold"
                    />
                  </div>
                </div>

                {/* Password field */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Mật khẩu bảo mật <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
                      <Lock size={16} />
                    </span>
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Phân biệt chữ hoa/thường"
                      className="w-full pl-9 pr-3 py-2 border border-gray-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-mono"
                    />
                    <span className="absolute inset-y-0 right-3 flex items-center text-[10px] text-gray-400 font-mono">
                      Demo: password123
                    </span>
                  </div>
                </div>

                {/* Actions submit button */}
                <button
                  type="submit"
                  className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-sm rounded-xl hover:shadow-lg transition-all active:scale-98 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <LogIn size={16} />
                  <span>ĐĂNG NHẬP HỆ THỐNG</span>
                </button>
              </form>

              {/* DEMO QUICK PROFILES INGRESS */}
              <div className="pt-3 border-t border-gray-150 dark:border-slate-850 space-y-2">
                <div className="flex items-center justify-between text-[10px] font-black uppercase text-gray-400 tracking-wider">
                  <span>Truy cập nhanh với Tài khoản mẫu:</span>
                  <span className="text-emerald-505 dark:text-emerald-400 text-[9px]">Sẵn đầy đủ quyền</span>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  {DEMO_ACCOUNTS.map((demo) => {
                    return (
                      <button
                        key={demo.id}
                        type="button"
                        onClick={() => handleQuickDemoLogin(demo)}
                        className="p-2 border border-gray-200 dark:border-slate-800 hover:border-emerald-505 dark:hover:border-emerald-500 rounded-xl bg-gray-50/70 hover:bg-emerald-50/20 dark:bg-slate-950/40 dark:hover:bg-slate-900/50 transition-all text-left flex items-center gap-2 cursor-pointer group"
                      >
                        <img
                          src={demo.avatar}
                          alt={demo.name}
                          referrerPolicy="no-referrer"
                          className="w-7 h-7 rounded-full object-cover border border-emerald-500/20 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <span className="block font-bold text-[10.5px] truncate text-gray-800 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-450">{demo.name}</span>
                          <span className="block text-[8px] font-mono text-gray-400 tracking-widest uppercase">Vai: {demo.role}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* VIEWPORT TYPE 2: REGISTRATION FORM FRAME */}
          {activeTab === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5 animate-fade-in">
              
              {/* Full name & Phone Number row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Họ và tên <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
                      <User size={14} />
                    </span>
                    <input
                      required
                      type="text"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="vd: Trần Quốc Huy"
                      className="w-full pl-8 pr-3 py-1.5 border border-gray-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-semibold"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Số điện thoại <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
                      <Phone size={14} />
                    </span>
                    <input
                      required
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="vd: 091xxxxxxx"
                      className="w-full pl-8 pr-3 py-1.5 border border-gray-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* Email & Password Registration */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Email liên hệ <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
                      <Mail size={14} />
                    </span>
                    <input
                      required
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="vd: huytran@gmail.com"
                      className="w-full pl-8 pr-3 py-1.5 border border-gray-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Thiết lập mật khẩu <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
                      <Lock size={14} />
                    </span>
                    <input
                      required
                      type="password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Tối thiểu 6 ký tự"
                      className="w-full pl-8 pr-3 py-1.5 border border-gray-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Interactive Role Card selectors */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  Chọn đúng vai trò hoạt động <span className="text-red-500">*</span>
                </label>
                
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'user', label: 'Cá nhân', desc: 'Có quyền xem giá, chat', color: 'border-blue-450 dark:border-blue-900', activeBg: 'bg-blue-50/20 border-blue-550 ring-1 ring-blue-400/50 text-blue-650 dark:text-blue-400' },
                    { id: 'agent', label: 'Môi giới', desc: 'Sơ lược CRM + quản lý', color: 'border-emerald-450 dark:border-emerald-900', activeBg: 'bg-emerald-50/20 border-emerald-555 ring-1 ring-emerald-400/50 text-emerald-650 dark:text-emerald-400' },
                    { id: 'company', label: 'Doanh nghiệp', desc: 'Thống kê lớn + VIP', color: 'border-indigo-450 dark:border-indigo-900', activeBg: 'bg-indigo-50/20 border-indigo-555 ring-1 ring-indigo-400/50 text-indigo-650 dark:text-indigo-400' },
                    { id: 'admin', label: 'Admin', desc: 'Toàn quyền cấu trúc', color: 'border-rose-450 dark:border-rose-900', activeBg: 'bg-rose-50/20 border-rose-555 ring-1 ring-rose-400/50 text-rose-650 dark:text-rose-400' }
                  ].map((it) => {
                    const isSelected = regRole === it.id;
                    return (
                      <button
                        key={it.id}
                        type="button"
                        onClick={() => setRegRole(it.id as any)}
                        className={`p-2 border rounded-xl text-center cursor-pointer transition-all ${
                          isSelected
                            ? it.activeBg
                            : 'border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-gray-500 hover:border-gray-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <span className="block font-black text-[11px] uppercase tracking-wide">{it.label}</span>
                        <span className="block text-[7.5px] leading-tight text-gray-400 mt-1">{it.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Conditional Extra forms depending on selected Role */}
              {regRole === 'agent' && (
                <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl space-y-1.5 animate-slide-down">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                    <Award size={15} />
                    <span>Chứng chỉ hoạt động Môi Giới (Chọn thêm)</span>
                  </div>
                  <input
                    type="text"
                    value={regLicense}
                    onChange={(e) => setRegLicense(e.target.value)}
                    placeholder="Nhập Mã số Chứng Chỉ Hành Nghề (vd: CCHN-2026-XXXXX)"
                    className="w-full px-3 py-1.5 border border-emerald-500/20 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 text-xs outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  <p className="text-[9px] text-gray-400">Nhập mã chứng chỉ giúp tài khoản của bạn nhận tín hiệu huy hiệu đã xác minh.</p>
                </div>
              )}

              {regRole === 'company' && (
                <div className="p-3 bg-indigo-505/5 border border-indigo-500/10 rounded-xl space-y-1.5 animate-slide-down">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-800 dark:text-indigo-400 bg-indigo-120/10">
                    <Building size={15} />
                    <span>Chi tiết Doanh nghiệp Địa Ốc</span>
                  </div>
                  <input
                    type="text"
                    value={regCompanyName}
                    onChange={(e) => setRegCompanyName(e.target.value)}
                    placeholder="Tên pháp nhân Công ty (vd: Công ty BDS Đông Nam)"
                    className="w-full px-3 py-1.5 border border-indigo-500/10 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 text-xs outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  <p className="text-[9px] text-gray-400">Tên doanh nghiệp sẽ hiển thị làm đơn vị chủ quản khi đăng tải và lưu trữ tệp cào quét.</p>
                </div>
              )}

              {/* Avatar selection grid */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  Chọn ảnh đại diện của bạn:
                </label>
                
                <div className="flex items-center gap-3">
                  <div className="relative shrink-0">
                    <img
                      src={regAvatar}
                      alt="Selected"
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-full object-cover border-2 border-emerald-500 shadow-sm"
                    />
                    <span className="absolute -bottom-1 -right-1 p-0.5 bg-emerald-600 rounded-full text-white">
                      <Check size={10} />
                    </span>
                  </div>

                  <div className="flex-1 grid grid-cols-6 gap-2">
                    {PRESET_AVATARS.map((avUrl, i) => {
                      const isAvaActive = regAvatar === avUrl;
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setRegAvatar(avUrl)}
                          className={`relative rounded-full aspect-square overflow-hidden border-2 cursor-pointer transition-all ${
                            isAvaActive ? 'border-emerald-500 scale-110 shadow' : 'border-transparent hover:scale-105'
                          }`}
                        >
                          <img
                            src={avUrl}
                            alt={`Avatar ${i}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Submit Registration button */}
              <button
                type="submit"
                className="w-full py-2.5 mt-2 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-extrabold text-sm rounded-xl hover:shadow-lg transition-all active:scale-98 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <UserPlus size={16} />
                <span>HOÀN THÀNH ĐĂNG KÝ MỚI</span>
              </button>
            </form>
          )}

        </div>

        {/* Info footer */}
        <div className="bg-gray-50 dark:bg-slate-950 p-4 border-t border-gray-150 dark:border-slate-850 text-center text-[10px] text-gray-450 dark:text-slate-400 flex flex-col items-center justify-center gap-1">
          <span>Để có kết nối liền mạch, tài khoản của bạn được lưu trong Hệ thống cục bộ trình duyệt.</span>
          <span className="font-semibold text-emerald-600 dark:text-emerald-400">© 2026 ValuEstate AI — Trust, Precision & Speed</span>
        </div>

      </div>

    </div>
  );
}
