import React, { useState } from 'react';
import { Home, Landmark, Search, Map, MessageSquare, PlusCircle, LayoutDashboard, FileText, CreditCard, Sun, Moon, UserCheck, ShieldAlert, History, User, LogIn, LogOut } from 'lucide-react';
import { UserAccount } from '../types';

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  role: 'guest' | 'user' | 'agent' | 'company' | 'admin';
  setRole: (role: 'guest' | 'user' | 'agent' | 'company' | 'admin') => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  currentUser: UserAccount | null;
  setCurrentUser: (user: UserAccount | null) => void;
  onOpenAuthModal: () => void;
}

export default function Header({
  currentTab,
  setCurrentTab,
  role,
  setRole,
  darkMode,
  setDarkMode,
  currentUser,
  setCurrentUser,
  onOpenAuthModal
}: HeaderProps) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const tabs = [
    { id: 'home', label: 'Trang Chủ', icon: Home, roles: ['guest', 'user', 'agent', 'company', 'admin'] },
    { id: 'pricemap', label: 'Bản Đồ Giá', icon: Map, roles: ['guest', 'user', 'agent', 'company', 'admin'] },
    { id: 'valuation', label: 'AI Định Giá', icon: Landmark, roles: ['guest', 'user', 'agent', 'company', 'admin'] },
    { id: 'history', label: 'Lịch Sử GD', icon: History, roles: ['guest', 'user', 'agent', 'company', 'admin'] },
    { id: 'chat', label: 'Hội Thoại', icon: MessageSquare, roles: ['user', 'agent', 'company', 'admin'], badge: true },
    { id: 'create', label: 'Đăng Ký Gửi', icon: PlusCircle, roles: ['user', 'agent', 'company', 'admin'] },
    { id: 'dashboard', label: 'Dashboard CRM', icon: LayoutDashboard, roles: ['agent', 'company', 'admin'] },
    { id: 'news', label: 'Tin Tức', icon: FileText, roles: ['guest', 'user', 'agent', 'company', 'admin'] },
    { id: 'payment', label: 'Gói Dịch Vụ', icon: CreditCard, roles: ['user', 'agent', 'company', 'admin'] },
  ];


  const roleLabels = {
    guest: 'Khách vãng lai',
    user: 'Thành viên (User)',
    agent: 'Môi giới (Agent)',
    company: 'Doanh nghiệp (CO)',
    admin: 'Quản trị viên'
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/95 dark:border-slate-800 dark:bg-slate-900/95 backdrop-blur-md transition-colors duration-200 shadow-sm" id="main-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setCurrentTab('home')} id="logo-block">
            <div className="p-2 bg-emerald-600 rounded-lg text-white font-bold flex items-center justify-center shadow-lg transition-transform hover:scale-105">
              <Landmark size={22} className="animate-pulse" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
                ValuEstate
              </span>
              <span className="hidden sm:inline-block ml-1 text-xs font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
                AI 3.5
              </span>
            </div>
          </div>

          {/* Navigation Controls */}
          <nav className="hidden lg:flex space-x-1" id="desktop-nav">
            {tabs.map((tab) => {
              if (!tab.roles.includes(role)) return null;
              const Icon = tab.icon;
              const isActive = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`nav-tab-${tab.id}`}
                  onClick={() => setCurrentTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 font-semibold'
                      : 'text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800/80 hover:text-gray-900 dark:hover:text-emerald-400'
                  }`}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Utility Utilities */}
          <div className="flex items-center gap-3" id="header-utilities">
            {/* Dark Mode Toggle */}
            <button
              id="dark-mode-toggler"
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-150 dark:text-slate-400 dark:hover:bg-slate-800 border border-transparent dark:border-slate-800/60 shadow-sm"
              aria-label="Toggle Theme"
            >
              {darkMode ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} className="text-emerald-600" />}
            </button>

            {/* AUTH STATUS SECTION */}
            {currentUser ? (
              <div className="relative" id="profile-dropdown-wrapper">
                {/* Expandable profile trigger */}
                <button
                  id="profile-trigger-btn"
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center gap-2 p-1 pl-2 pr-2.5 rounded-full border border-gray-200 hover:border-emerald-500 dark:border-slate-800 dark:hover:border-emerald-500 bg-gray-50/70 hover:bg-white dark:bg-slate-950/40 dark:hover:bg-slate-900 transition-all text-left shadow-xs cursor-pointer focus:outline-none"
                >
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full object-cover border border-emerald-500"
                  />
                  <div className="hidden sm:block min-w-0">
                    <span className="block text-xs font-bold truncate max-w-[125px] text-gray-800 dark:text-slate-200">
                      {currentUser.name}
                    </span>
                    <span className="block text-[8px] font-mono text-emerald-600 dark:text-emerald-400 font-black uppercase tracking-wider">
                      {currentUser.role === 'guest' ? 'GUEST' : currentUser.role.toUpperCase()}
                    </span>
                  </div>
                </button>

                {/* Profile expanded popover card */}
                {showProfileMenu && (
                  <>
                    <div 
                      className="fixed inset-0 z-40" 
                      onClick={() => setShowProfileMenu(false)}
                    />
                    <div 
                      className="absolute right-0 mt-2.5 w-72 bg-white dark:bg-slate-900 border border-gray-205 dark:border-slate-800 rounded-2xl shadow-2xl z-50 p-4 space-y-3 animate-fade-in text-xs text-gray-700 dark:text-slate-200"
                      id="profile-dropdown-menu"
                    >
                      {/* Inner header */}
                      <div className="flex items-center gap-3 pb-3 border-b border-gray-150 dark:border-slate-850">
                        <img
                          src={currentUser.avatar}
                          alt={currentUser.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-full object-cover border-2 border-emerald-500"
                        />
                        <div className="min-w-0 flex-1">
                          <h4 className="font-extrabold text-sm truncate text-gray-900 dark:text-white">{currentUser.name}</h4>
                          <p className="text-[10px] text-gray-400 truncate">{currentUser.email}</p>
                          <span className={`inline-block mt-1 px-1.5 py-0.5 rounded text-[8px] font-mono font-black uppercase ${
                            currentUser.role === 'admin' 
                              ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400' 
                              : currentUser.role === 'company'
                              ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400'
                              : currentUser.role === 'agent'
                              ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400'
                              : 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400'
                          }`}>
                            Vai trò: {roleLabels[currentUser.role]}
                          </span>
                        </div>
                      </div>

                      {/* Detail attributes listing */}
                      <div className="space-y-1.5 py-1 text-[11px] text-gray-500 dark:text-slate-350 font-medium">
                        {currentUser.phoneNumber && (
                          <div className="flex items-center gap-1.5">
                            <span className="text-gray-400 w-4">📞</span>
                            <span className="font-bold text-gray-700 dark:text-slate-200">{currentUser.phoneNumber}</span>
                          </div>
                        )}
                        {currentUser.agentLicense && (
                          <div className="flex items-center gap-1.5 bg-emerald-50 max-w-fit dark:bg-emerald-950/20 px-2 py-0.5 rounded border border-emerald-100 dark:border-emerald-900/30">
                            <span className="text-emerald-600 w-4">🎖️</span>
                            <span className="font-mono text-[9px] font-bold text-emerald-700 dark:text-emerald-400">CC: {currentUser.agentLicense}</span>
                          </div>
                        )}
                        {currentUser.companyName && (
                          <div className="flex items-center gap-1.5">
                            <span className="text-gray-400 w-4">🏢</span>
                            <span className="font-semibold text-gray-700 dark:text-slate-200">{currentUser.companyName}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1.5">
                          <span className="text-gray-400 w-4">📅</span>
                          <span>Tham gia: <strong className="text-gray-700 dark:text-slate-300">{currentUser.joinedDate}</strong></span>
                        </div>
                      </div>

                      {/* Developer utilities simulator inline inside profile card */}
                      <div className="pt-2 border-t border-gray-150 dark:border-slate-850 space-y-1.5">
                        <label className="block text-[8px] font-black text-gray-400 uppercase tracking-widest font-mono">
                          ⚡ Giả lập quyền nhanh (Dev):
                        </label>
                        <select
                          id="quick-dev-role-select"
                          value={role}
                          onChange={(e) => {
                            const val = e.target.value as any;
                            setRole(val);
                            // Set custom user role representation as well
                            setCurrentUser({
                              ...currentUser,
                              role: val
                            });
                          }}
                          className="w-full text-[10px] font-semibold py-1 px-1.5 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded text-gray-800 dark:text-slate-200 outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                        >
                          <option value="guest">Khách vãng lai (Guest)</option>
                          <option value="user">Người dùng (Chat User)</option>
                          <option value="agent">Môi giới (Agent)</option>
                          <option value="company">Doanh nghiệp (CO)</option>
                          <option value="admin">Quản trị (Admin)</option>
                        </select>
                      </div>

                      {/* Log out actions buttons */}
                      <button
                        type="button"
                        onClick={() => {
                          setShowProfileMenu(false);
                          localStorage.removeItem('valuestate_active_user');
                          setCurrentUser(null);
                          setRole('guest');
                          setCurrentTab('home');
                        }}
                        className="w-full py-1.5 mt-2 bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/20 dark:hover:bg-rose-900/30 dark:text-rose-400 rounded-lg text-[10.5px] font-bold flex items-center justify-center gap-1.5 border border-rose-200/50 transition-all cursor-pointer"
                      >
                        <LogOut size={13} />
                        <span>ĐĂNG XUẤT</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold rounded-lg transition-all shadow-sm shadow-emerald-500/20 hover:shadow active:scale-95 cursor-pointer"
                id="login-activation-btn"
              >
                <LogIn size={13} />
                <span>ĐĂNG NHẬP / ĐĂNG KÝ</span>
              </button>
            )}
            
            {/* Warning indicator about client limitations */}
            {role === 'guest' && (
              <span className="hidden xl:flex items-center gap-1.5 text-xs text-amber-600 bg-amber-50 dark:bg-amber-950/20 dark:text-amber-400 px-2 py-1.5 rounded-lg font-medium border border-amber-250 dark:border-amber-900/50">
                <ShieldAlert size={14} /> Ký gửi, Chat cần Đăng nhập
              </span>
            )}
          </div>

        </div>
      </div>

      {/* Mobile Bar Controls */}
      <div className="lg:hidden flex border-t border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/20 px-2 overflow-x-auto gap-1 py-1" id="mobile-navigation-scroll">
        {tabs.map((tab) => {
          if (!tab.roles.includes(role)) return null;
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setCurrentTab(tab.id)}
              className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-full shrink-0 transition-all ${
                isActive
                  ? 'bg-emerald-600 text-white'
                  : 'text-gray-600 dark:text-slate-350 hover:bg-gray-100 dark:hover:bg-slate-800/50'
              }`}
            >
              <Icon size={13} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
