import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import HomeTab from './components/HomeTab';
import SearchTab from './components/SearchTab';
import PriceMapTab from './components/PriceMapTab';
import ValuationTab from './components/ValuationTab';
import HistoryTab from './components/HistoryTab';
import ChatTab from './components/ChatTab';
import CreateListingTab from './components/CreateListingTab';
import DashboardCRMTab from './components/DashboardCRMTab';
import NewsTab from './components/NewsTab';
import PaymentTab from './components/PaymentTab';
import ListingDetailModal from './components/ListingDetailModal';
import AuthModal from './components/AuthModal';
import { Listing, NewsPost, PropertyCategory, PropertyType, UserAccount } from './types';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [role, setRole] = useState<'guest' | 'user' | 'agent' | 'company' | 'admin'>('guest'); // Default to Guest
  const [darkMode, setDarkMode] = useState<boolean>(false);

  // User Session Management State
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    const saved = localStorage.getItem('valuestate_active_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);

  // Automatically sync role with active logged-in user profile status
  useEffect(() => {
    if (currentUser) {
      setRole(currentUser.role);
    } else {
      setRole('guest'); // Reset to guest visitor when logged out
    }
  }, [currentUser]);

  // Cross-tab Search values
  const [searchParams, setSearchParams] = useState<{
    type: PropertyType;
    category: PropertyCategory | 'all';
    district: string;
  }>({
    type: 'sell',
    category: 'all',
    district: '',
  });

  // Highlight modal listing state
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  
  // Highlight news article detail state
  const [activeNewsPostId, setActiveNewsPostId] = useState<string | null>(null);

  // Sync Dark Mode class list with HTML Element
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Handle HomeTab Hero Search redirects
  const handleHomeSearchTrigger = (
    type: PropertyType,
    category: PropertyCategory | 'all',
    district: string
  ) => {
    setSearchParams({ type, category, district });
    setCurrentTab('search');
  };

  // Direct details navigation for news posts from the landing page
  const handleOpenNewsPostDetail = (post: NewsPost) => {
    setActiveNewsPostId(post.id);
    setCurrentTab('news');
  };

  // Direct chat handoff from details modal
  const handleOpenBrokerChat = (listing: Listing) => {
    // Ensure role is logged in (at least 'user') to access Chat
    if (role === 'guest') {
      setRole('user');
    }
    setCurrentTab('chat');
  };

  return (
    <div className="min-h-screen bg-gray-50/50 text-gray-800 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200 flex flex-col justify-between">
      
      {/* GLOBAL BANNER HEADER */}
      <Header
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setCurrentTab(tab);
          // If navigating to news tab list, clear active selected article detail
          if (tab === 'news') {
            setActiveNewsPostId(null);
          }
        }}
        role={role}
        setRole={(val) => {
          setRole(val);
          if (currentUser) {
            const updated = { ...currentUser, role: val };
            setCurrentUser(updated);
            localStorage.setItem('valuestate_active_user', JSON.stringify(updated));
          }
        }}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        currentUser={currentUser}
        setCurrentUser={(user) => {
          setCurrentUser(user);
          if (user) {
            localStorage.setItem('valuestate_active_user', JSON.stringify(user));
          } else {
            localStorage.removeItem('valuestate_active_user');
          }
        }}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
      />

      {/* CORE ACTIVE VIEWPORT */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        
        {currentTab === 'home' && (
          <HomeTab
            onSearchTrigger={handleHomeSearchTrigger}
            onOpenListing={setSelectedListing}
            onOpenNewsPost={handleOpenNewsPostDetail}
            setCurrentTab={setCurrentTab}
          />
        )}

        {currentTab === 'search' && (
          <SearchTab
            initialType={searchParams.type}
            initialCategory={searchParams.category}
            initialDistrict={searchParams.district}
            onOpenListing={setSelectedListing}
          />
        )}

        {currentTab === 'pricemap' && (
          <PriceMapTab />
        )}

        {currentTab === 'valuation' && (
          <ValuationTab />
        )}

        {currentTab === 'history' && (
          <HistoryTab />
        )}

        {currentTab === 'chat' && (
          <ChatTab />
        )}

        {currentTab === 'create' && (
          <CreateListingTab />
        )}

        {currentTab === 'dashboard' && (
          <DashboardCRMTab />
        )}

        {currentTab === 'news' && (
          <NewsTab
            activePostId={activeNewsPostId}
            setActivePostId={setActiveNewsPostId}
          />
        )}

        {currentTab === 'payment' && (
          <PaymentTab />
        )}

      </main>

      {/* FOOTER METRICS */}
      <footer className="py-6 border-t border-gray-200 text-center text-xs text-gray-400 dark:border-slate-850 bg-white dark:bg-slate-900 shrink-0">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>© 2026 ValuEstate AI Inc. Tất cả quyền được bảo hộ.</span>
          <span className="font-mono flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Máy chủ AI đang trực tuyến (Port 3000 Ingress Routing)
          </span>
        </div>
      </footer>

      {/* GLOBAL MODAL DETAIL DRAWER */}
      {selectedListing && (
        <ListingDetailModal
          listing={selectedListing}
          onClose={() => setSelectedListing(null)}
          onOpenChat={handleOpenBrokerChat}
        />
      )}

      {/* SERVICE AUTH REGISTRATION PORTAL MODAL */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={(user) => {
          setCurrentUser(user);
          localStorage.setItem('valuestate_active_user', JSON.stringify(user));
          // Reset view to appropriate dashboard or home based on role
          if (user.role === 'agent' || user.role === 'company' || user.role === 'admin') {
            setCurrentTab('dashboard');
          } else {
            setCurrentTab('home');
          }
        }}
      />

    </div>
  );
}
