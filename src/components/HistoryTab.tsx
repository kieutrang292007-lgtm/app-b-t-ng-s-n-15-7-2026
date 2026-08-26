import React, { useState, useMemo } from 'react';
import { 
  History, 
  Search, 
  MapPin, 
  Building, 
  Calendar, 
  Filter, 
  TrendingUp, 
  Coins, 
  FileCheck, 
  Plus, 
  RefreshCw, 
  ChevronDown, 
  AlertCircle,
  X,
  PlusCircle,
  ArrowUpDown,
  BookOpen
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Legend, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line,
  CartesianGrid
} from 'recharts';
import { mockTransactions } from '../data/mockTransactions';
import { CompletedTransaction, PropertyCategory, PropertyType } from '../types';

export default function HistoryTab() {
  const [transactions, setTransactions] = useState<CompletedTransaction[]>(mockTransactions);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<PropertyType | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<PropertyCategory | 'all'>('all');
  const [selectedProvince, setSelectedProvince] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  
  // Date Filters
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  
  // Quick Filters State
  const [quickDateFilter, setQuickDateFilter] = useState<string>('all');

  // Sorting
  const [sortBy, setSortBy] = useState<'date' | 'price' | 'area'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // New Transaction Form State
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newTx, setNewTx] = useState({
    title: '',
    type: 'sell' as PropertyType,
    category: 'chung_cu' as PropertyCategory,
    price: '',
    area: '',
    address: '',
    province: 'Hồ Chí Minh',
    district: '',
    ward: '',
    completedDate: new Date().toISOString().substring(0, 10),
    agentName: 'Nguyễn Thành Nam',
    legal: 'Sổ hồng' as any,
    notes: ''
  });

  const [formError, setFormError] = useState('');

  // Selected Tx Detail Popup
  const [inspectTx, setInspectTx] = useState<CompletedTransaction | null>(null);

  // Available Provinces extracted dynamically from dataset
  const provinces = useMemo(() => {
    const list = new Set(transactions.map(t => t.province));
    return Array.from(list);
  }, [transactions]);

  // Available Districts extracted dynamically based on selected Province
  const districts = useMemo(() => {
    if (selectedProvince === 'all') return [];
    const list = new Set(
      transactions
        .filter(t => t.province === selectedProvince)
        .map(t => t.district)
    );
    return Array.from(list);
  }, [selectedProvince, transactions]);

  // Handle Quick Date Filters
  const handleQuickDateSelect = (filterId: string) => {
    setQuickDateFilter(filterId);
    const today = new Date('2026-06-10'); // Unified Mock Time
    
    if (filterId === 'all') {
      setStartDate('');
      setEndDate('');
    } else if (filterId === 'last30') {
      const past = new Date(today);
      past.setDate(today.getDate() - 30);
      setStartDate(past.toISOString().substring(0, 10));
      setEndDate(today.toISOString().substring(0, 10));
    } else if (filterId === 'last6m') {
      const past = new Date(today);
      past.setMonth(today.getMonth() - 6);
      setStartDate(past.toISOString().substring(0, 10));
      setEndDate(today.toISOString().substring(0, 10));
    } else if (filterId === 'y2026') {
      setStartDate('2026-01-01');
      setEndDate('2026-12-31');
    } else if (filterId === 'y2025') {
      setStartDate('2025-01-01');
      setEndDate('2025-12-31');
    }
  };

  // Filter Logic
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      // General search term
      const matchesSearch = 
        t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.agentName.toLowerCase().includes(searchTerm.toLowerCase());
      
      // Type
      const matchesType = selectedType === 'all' || t.type === selectedType;

      // Category
      const matchesCategory = selectedCategory === 'all' || t.category === selectedCategory;

      // Location
      const matchesProvince = selectedProvince === 'all' || t.province === selectedProvince;
      const matchesDistrict = selectedDistrict === 'all' || t.district === selectedDistrict;

      // Custom Date Range
      let matchesDate = true;
      if (startDate) {
        matchesDate = matchesDate && t.completedDate >= startDate;
      }
      if (endDate) {
        matchesDate = matchesDate && t.completedDate <= endDate;
      }

      return matchesSearch && matchesType && matchesCategory && matchesProvince && matchesDistrict && matchesDate;
    }).sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'date') {
        comparison = a.completedDate.localeCompare(b.completedDate);
      } else if (sortBy === 'price') {
        // Rent (Million/month) vs Sell (Billion VND). 1 Billion = 1000 Million.
        // Normalize price to Billions for proper comparison
        const priceA = a.priceUnit === 'Million/month' ? a.price / 1000 : a.price;
        const priceB = b.priceUnit === 'Million/month' ? b.price / 1000 : b.price;
        comparison = priceA - priceB;
      } else if (sortBy === 'area') {
        comparison = a.area - b.area;
      }
      return sortOrder === 'desc' ? -comparison : comparison;
    });
  }, [transactions, searchTerm, selectedType, selectedCategory, selectedProvince, selectedDistrict, startDate, endDate, sortBy, sortOrder]);

  // Overall Statistics calculated based on Filtered result
  const stats = useMemo(() => {
    const totalCount = filteredTransactions.length;
    const sellCount = filteredTransactions.filter(t => t.type === 'sell').length;
    const rentCount = filteredTransactions.filter(t => t.type === 'rent').length;
    
    const totalSellValue = filteredTransactions
      .filter(t => t.type === 'sell')
      .reduce((sum, t) => sum + t.price, 0);

    const totalRentValue = filteredTransactions
      .filter(t => t.type === 'rent')
      .reduce((sum, t) => sum + t.price, 0);

    return {
      totalCount,
      sellCount,
      rentCount,
      totalSellValue: parseFloat(totalSellValue.toFixed(2)),
      totalRentValue: parseFloat(totalRentValue.toFixed(2)),
    };
  }, [filteredTransactions]);

  // Recharts: Aggregating Monthly Transaction timeline
  const timelineChartData = useMemo(() => {
    const monthsObj: { [key: string]: { name: string; sell_count: number; rent_count: number; volume: number } } = {};
    
    // Sort transactions chronologically to build month labels
    const chronTransactions = [...filteredTransactions].sort((a, b) => a.completedDate.localeCompare(b.completedDate));

    chronTransactions.forEach(t => {
      const dateParts = t.completedDate.split('-');
      if (dateParts.length >= 2) {
        const monthLabel = `${dateParts[1]}/${dateParts[0]}`; // MM/YYYY
        if (!monthsObj[monthLabel]) {
          monthsObj[monthLabel] = {
            name: monthLabel,
            sell_count: 0,
            rent_count: 0,
            volume: 0
          };
        }
        if (t.type === 'sell') {
          monthsObj[monthLabel].sell_count += 1;
        } else {
          monthsObj[monthLabel].rent_count += 1;
        }
        monthsObj[monthLabel].volume += 1;
      }
    });

    return Object.values(monthsObj);
  }, [filteredTransactions]);

  // Recharts: Distribution of Property Categories
  const categoryChartData = useMemo(() => {
    const counts: { [key: string]: number } = {
      'chung_cu': 0,
      'nha_pho': 0,
      'dat_nen': 0,
      'biet_thu': 0,
      'shophouse': 0
    };

    filteredTransactions.forEach(t => {
      if (counts[t.category] !== undefined) {
        counts[t.category] += 1;
      }
    });

    const vietLabels: { [key: string]: string } = {
      'chung_cu': 'Chung cư',
      'nha_pho': 'Nhà phố',
      'dat_nen': 'Đất nền',
      'biet_thu': 'Biệt thự',
      'shophouse': 'Shophouse'
    };

    return Object.keys(counts)
      .map(key => ({
        name: vietLabels[key] || key,
        value: counts[key]
      }))
      .filter(item => item.value > 0);
  }, [filteredTransactions]);

  // Recharts Color Palette
  const COLORS = ['#059669', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6'];

  // Handle Form Submission
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTx.title || !newTx.price || !newTx.area || !newTx.address || !newTx.district || !newTx.ward) {
      setFormError('Vui lòng điền đầy đủ các thông tin bắt buộc (*).');
      return;
    }

    const priceVal = parseFloat(newTx.price);
    const areaVal = parseFloat(newTx.area);

    if (isNaN(priceVal) || priceVal <= 0) {
      setFormError('Giá trị giao dịch phải là số dương hợp lệ.');
      return;
    }
    if (isNaN(areaVal) || areaVal <= 0) {
      setFormError('Diện tích gia tăng phải là số dương hợp lệ.');
      return;
    }

    const createdRecord: CompletedTransaction = {
      id: `tx-custom-${Date.now()}`,
      title: newTx.title,
      type: newTx.type,
      category: newTx.category,
      price: priceVal,
      priceUnit: newTx.type === 'sell' ? 'Billion' : 'Million/month',
      area: areaVal,
      address: `${newTx.address}, ${newTx.ward}, ${newTx.district}, ${newTx.province}`,
      province: newTx.province,
      district: newTx.district,
      ward: newTx.ward,
      completedDate: newTx.completedDate,
      agentName: newTx.agentName,
      legal: newTx.legal,
      notes: newTx.notes
    };

    setTransactions(prev => [createdRecord, ...prev]);
    setIsAddOpen(false);
    setFormError('');
    // Reset inputs
    setNewTx({
      title: '',
      type: 'sell',
      category: 'chung_cu',
      price: '',
      area: '',
      address: '',
      province: 'Hồ Chí Minh',
      district: '',
      ward: '',
      completedDate: new Date().toISOString().substring(0, 10),
      agentName: 'Nguyễn Thành Nam',
      legal: 'Sổ hồng',
      notes: ''
    });
  };

  const getCategoryLabel = (cat: PropertyCategory) => {
    const list: { [key in PropertyCategory]: string } = {
      chung_cu: 'Chung cư',
      nha_pho: 'Nhà phố',
      dat_nen: 'Đất nền',
      biet_thu: 'Biệt thự',
      shophouse: 'Shophouse'
    };
    return list[cat] || cat;
  };

  const resetAllFilters = () => {
    setSearchTerm('');
    setSelectedType('all');
    setSelectedCategory('all');
    setSelectedProvince('all');
    setSelectedDistrict('all');
    setStartDate('');
    setEndDate('');
    setQuickDateFilter('all');
  };

  return (
    <div className="space-y-8 pb-16" id="transaction-history-tab">
      
      {/* 1. HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 dark:border-slate-800 pb-5">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
            <BookOpen size={12} /> Cổng thông tin giao dịch chính thức
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white flex items-center gap-2">
            <History size={28} className="text-emerald-600" />
            Lịch Sử Giao Dịch Bất Động Sản
          </h1>
          <p className="text-gray-500 dark:text-slate-400 text-xs sm:text-sm">
            Tra cứu biến động giá cả, thông tin pháp lý công chứng của các giao dịch hoàn tất có thực tế trên thị trường.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl shadow-md transition-all active:scale-95"
          >
            <Plus size={16} /> Đăng Ký Giao Dịch Mới
          </button>
          <button
            onClick={resetAllFilters}
            className="p-2.5 rounded-xl border border-gray-200 dark:border-slate-800 text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-700 dark:hover:text-white transition-all shadow-xs"
            title="Đặt lại bộ lọc"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* 2. STATS SUMMARIES CARDS */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="history-summary-stats">
        
        {/* Total Transactions */}
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 p-4 rounded-xl shadow-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Tổng giao dịch</span>
            <span className="p-1.5 bg-gray-100 dark:bg-slate-800 rounded-lg text-gray-600 dark:text-slate-350">
              <History size={16} />
            </span>
          </div>
          <strong className="block text-2xl font-black text-gray-900 dark:text-white">
            {stats.totalCount} <span className="text-xs font-normal text-gray-400">Hợp đồng</span>
          </strong>
          <span className="text-xs text-gray-500 mt-1 block">
            {stats.sellCount} Bán • {stats.rentCount} Thuê
          </span>
        </div>

        {/* Sell volume value */}
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 p-4 rounded-xl shadow-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider font-semibold text-emerald-600 dark:text-emerald-400">Tổng Giá Trị Mua Bán</span>
            <span className="p-1.5 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg text-emerald-600">
              <Coins size={16} />
            </span>
          </div>
          <strong className="block text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {stats.totalSellValue.toLocaleString('vi-VN')} <span className="text-xs font-normal">Tỷ VND</span>
          </strong>
          <span className="text-xs text-gray-500 mt-1 block">
            Qua {stats.sellCount} căn hộ & đất nền đã công chứng dứt điểm.
          </span>
        </div>

        {/* Rent monthly volume */}
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 p-4 rounded-xl shadow-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider text-blue-600 dark:text-blue-400">Giá Trị Cho Thuê (Tháng)</span>
            <span className="p-1.5 bg-blue-50 dark:bg-blue-950/30 rounded-lg text-blue-600">
              <FileCheck size={16} />
            </span>
          </div>
          <strong className="block text-2xl font-black text-blue-600 dark:text-blue-400">
            {stats.totalRentValue.toLocaleString('vi-VN')} <span className="text-xs font-normal">Tr/Tháng</span>
          </strong>
          <span className="text-xs text-gray-500 mt-1 block">
            Có {stats.rentCount} giao dịch bao gồm Shophouse & Studio.
          </span>
        </div>

        {/* Media pricing estimation */}
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 p-4 rounded-xl shadow-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Diện tích trung bình</span>
            <span className="p-1.5 bg-amber-50 dark:bg-amber-950/30 rounded-lg text-amber-600">
              <TrendingUp size={16} />
            </span>
          </div>
          <strong className="block text-2xl font-black text-gray-900 dark:text-white">
            {filteredTransactions.length > 0 
              ? (filteredTransactions.reduce((acc, t) => acc + t.area, 0) / filteredTransactions.length).toFixed(1) 
              : 0} <span className="text-xs font-normal text-gray-400">m²</span>
          </strong>
          <span className="text-xs text-gray-500 mt-1 block">
            Tỷ lệ thanh khoản cao ở diện tích phổ thông.
          </span>
        </div>

      </section>

      {/* 3. MULTI-LEVEL FILTER CONTROLS */}
      <section className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-850 rounded-2xl p-6 shadow-xs flex flex-col gap-6">
        
        {/* Row 1: Search text & Type filters */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          
          {/* Text Search address/agent */}
          <div className="lg:col-span-4 relative">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1.5">Từ khoá tìm kiếm</label>
            <div className="relative">
              <Search className="absolute left-3.5 top-3 text-gray-400 dark:text-slate-500" size={17} />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Tên căn hộ, ID,địa chỉ, môi giới..."
                className="w-full bg-gray-50 focus:bg-white dark:bg-slate-800/50 dark:focus:bg-slate-850 pl-10 pr-4 py-2.5 rounded-xl text-sm border-0 focus:ring-2 focus:ring-emerald-500 outline-none text-gray-800 dark:text-slate-100 placeholder-gray-400 transition-all font-medium"
              />
            </div>
          </div>

          {/* Type Selector (Sell, Rent, All) */}
          <div className="lg:col-span-4">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1.5">Hình thức giao dịch</label>
            <div className="flex bg-gray-150 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold">
              {[
                { id: 'all', label: 'Tất cả hình thức' },
                { id: 'sell', label: 'Bán đứt' },
                { id: 'rent', label: 'Cho thuê' }
              ].map(typeItem => (
                <button
                  key={typeItem.id}
                  type="button"
                  onClick={() => setSelectedType(typeItem.id as any)}
                  className={`flex-1 py-2 text-center rounded-lg transition-all ${
                    selectedType === typeItem.id
                      ? 'bg-white text-emerald-700 dark:bg-slate-700 dark:text-emerald-400 shadow-sm'
                      : 'text-gray-500 hover:text-gray-800 dark:text-slate-400'
                  }`}
                >
                  {typeItem.label}
                </button>
              ))}
            </div>
          </div>

          {/* Property Category */}
          <div className="lg:col-span-4">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1.5">Phân loại loại hình</label>
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value as any)}
              className="w-full bg-gray-50 dark:bg-slate-800/50 p-2.5 rounded-xl text-sm font-semibold text-gray-700 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none cursor-pointer border border-transparent dark:border-slate-800"
            >
              <option value="all">📁 Tất cả loại hình</option>
              <option value="chung_cu">🏢 Chung cư</option>
              <option value="nha_pho">🏡 Nhà phố</option>
              <option value="dat_nen">🗺️ Đất nền</option>
              <option value="biet_thu">🏰 Biệt thự</option>
              <option value="shophouse">🏪 Shophouse</option>
            </select>
          </div>

        </div>

        {/* Row 2: Location (Province, District) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-1 border-t border-gray-100 dark:border-slate-800/50">
          
          {/* Province */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1.5 flex items-center gap-1">
              <MapPin size={12} className="text-gray-400" /> Tỉnh/Thành phố
            </label>
            <select
              value={selectedProvince}
              onChange={e => {
                setSelectedProvince(e.target.value);
                setSelectedDistrict('all'); // Reset district when province shifts
              }}
              className="w-full bg-gray-50 dark:bg-slate-800/50 p-2.5 rounded-xl text-sm font-medium text-gray-700 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500 border border-transparent dark:border-slate-800 outline-none cursor-pointer"
            >
              <option value="all">📍 Toàn quốc (Tất cả)</option>
              {provinces.map(prov => (
                <option key={prov} value={prov}>{prov}</option>
              ))}
            </select>
          </div>

          {/* District */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1.5 flex items-center gap-1">
              <MapPin size={12} className="text-gray-400" /> Quận/Huyện
            </label>
            <select
              value={selectedDistrict}
              onChange={e => setSelectedDistrict(e.target.value)}
              disabled={selectedProvince === 'all'}
              className="w-full bg-gray-50 dark:bg-slate-800/50 disabled:opacity-50 p-2.5 rounded-xl text-sm font-medium text-gray-700 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500 border border-transparent dark:border-slate-800 outline-none cursor-pointer"
            >
              <option value="all">📍 Tất cả Quận/Huyện</option>
              {districts.map(dist => (
                <option key={dist} value={dist}>{dist}</option>
              ))}
            </select>
          </div>

          {/* Start Date */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1.5 flex items-center gap-1">
              <Calendar size={12} className="text-gray-400" /> Ngày hoàn tất từ
            </label>
            <input
              type="date"
              value={startDate}
              onChange={e => {
                setStartDate(e.target.value);
                setQuickDateFilter('custom');
              }}
              className="w-full bg-gray-50 dark:bg-slate-800/50 p-2.5 rounded-xl text-sm font-medium text-gray-700 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500 border border-transparent dark:border-slate-800 outline-none"
            />
          </div>

          {/* End Date */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1.5 flex items-center gap-1">
              <Calendar size={12} className="text-gray-400" /> Ngày hoàn tất đến
            </label>
            <input
              type="date"
              value={endDate}
              onChange={e => {
                setEndDate(e.target.value);
                setQuickDateFilter('custom');
              }}
              className="w-full bg-gray-50 dark:bg-slate-800/50 p-2.5 rounded-xl text-sm font-medium text-gray-700 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500 border border-transparent dark:border-slate-800 outline-none"
            />
          </div>

        </div>

        {/* Row 3: Quick time intervals */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100 dark:border-slate-800/50">
          <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mr-2">Mốc thời gian nhanh:</span>
          {[
            { id: 'all', label: 'Toàn bộ thời gian' },
            { id: 'last30', label: '30 ngày gần đây' },
            { id: 'last6m', label: '6 tháng qua' },
            { id: 'y2026', label: 'Năm 2026' },
            { id: 'y2025', label: 'Năm 2025' }
          ].map(btn => (
            <button
              key={btn.id}
              onClick={() => handleQuickDateSelect(btn.id)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-all font-medium ${
                quickDateFilter === btn.id
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-700 dark:text-emerald-400 font-semibold'
                  : 'bg-white dark:bg-slate-850 hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-600 dark:text-slate-300 border-gray-200 dark:border-slate-800'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

      </section>

      {/* 4. CHARTS INSIGHTS SECTION */}
      {filteredTransactions.length > 0 ? (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="history-charts-area">
          
          {/* Monthly Volume BarChart (Recharts) */}
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/80 p-5 rounded-2xl shadow-xs">
            <h3 className="text-sm font-bold text-gray-800 dark:text-slate-200 mb-4 flex items-center gap-1.5">
              <TrendingUp size={16} className="text-emerald-600" /> Tiến Trình Giao Dịch Đã Hoàn Tất Theo Tháng
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={timelineChartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" className="dark:stroke-slate-800" />
                  <XAxis dataKey="name" fontSize={11} tickLine={false} axisLine={false} className="text-gray-400 dark:fill-slate-500" />
                  <YAxis fontSize={11} tickLine={false} axisLine={false} className="text-gray-400 dark:fill-slate-500" />
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '12px', 
                      background: 'rgba(15, 23, 42, 0.95)', 
                      borderColor: '#1e293b', 
                      color: 'white',
                      fontSize: '12px'
                    }} 
                  />
                  <Legend iconSize={10} wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar name="Bán đứt" dataKey="sell_count" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar name="Cho thuê" dataKey="rent_count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Category Distribution PieChart (Recharts) */}
          <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/80 p-5 rounded-2xl shadow-xs flex flex-col justify-between">
            <h3 className="text-sm font-bold text-gray-800 dark:text-slate-200 mb-2 flex items-center gap-1.5">
              <Building size={16} className="text-emerald-600" /> Tỷ Lệ Cơ Cấu Loại Hình Giao Dịch
            </h3>
            
            {categoryChartData.length > 0 ? (
              <div className="h-52 flex items-center justify-center relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {categoryChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '12px', 
                        background: 'rgba(15, 23, 42, 0.95)', 
                        color: 'white',
                        fontSize: '12px'
                      }} 
                    />
                  </PieChart>
                </ResponsiveContainer>
                
                {/* Center text */}
                <div className="absolute text-center">
                  <span className="block text-[10px] uppercase text-gray-400 font-bold">Thanh khoản</span>
                  <strong className="text-lg font-black text-gray-800 dark:text-slate-100">{filteredTransactions.length} căn</strong>
                </div>
              </div>
            ) : (
              <div className="h-52 flex items-center justify-center text-xs text-gray-400">Không có dữ liệu loại hình.</div>
            )}

            {/* Custom Legend */}
            <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-gray-100 dark:border-slate-800/50">
              {categoryChartData.map((item, index) => (
                <div key={item.name} className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full inline-block shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                  <span className="text-gray-500 truncate dark:text-slate-400 font-medium">{item.name} ({item.value})</span>
                </div>
              ))}
            </div>

          </div>

        </section>
      ) : null}

      {/* 5. DATA TABLE & RESULTS */}
      <section className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
        
        {/* Table Control Header */}
        <div className="p-5 border-b border-gray-150 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-gray-800 dark:text-slate-200">
              Danh Sách Giao Dịch Thành Công ({filteredTransactions.length} kết quả)
            </h3>
            <p className="text-xs text-gray-400">Nhấp vào bất kỳ hàng nào để xem hợp đồng pháp lý đầy đủ và ghi chú giao dịch.</p>
          </div>

          {/* Sorter Selector */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-gray-400 font-bold flex items-center gap-1">
              <ArrowUpDown size={12} /> Sắp xếp theo:
            </span>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="bg-gray-50 dark:bg-slate-800 px-3 py-1.5 rounded-lg border-0 font-semibold cursor-pointer outline-none focus:ring-1 focus:ring-emerald-500 text-gray-700 dark:text-slate-200"
            >
              <option value="date">Ngày hoàn tất (Mới nhất)</option>
              <option value="price">Giá trị giao dịch</option>
              <option value="area">Diện tích (m²)</option>
            </select>
            <button
              onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
              className="p-1.5 bg-gray-50 dark:bg-slate-800 text-gray-500 dark:text-slate-350 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg font-bold border border-transparent"
              title="Đổi chiều sắp xếp"
            >
              {sortOrder === 'desc' ? 'Giảm dần (▼)' : 'Tăng dần (▲)'}
            </button>
          </div>
        </div>

        {/* Core items table */}
        {filteredTransactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse" id="history-data-table-tag">
              <thead>
                <tr className="bg-gray-50 dark:bg-slate-850/50 text-[10px] uppercase tracking-wide font-black border-b border-gray-150 dark:border-slate-800 text-gray-400">
                  <th className="py-3 px-5">Mã Giao Dịch & Loại Hình</th>
                  <th className="py-3 px-4">Bất Động Sản</th>
                  <th className="py-3 px-4 text-right">Phí/Giá Trị</th>
                  <th className="py-3 px-4 text-right">Diện Tích</th>
                  <th className="py-3 px-4">Tỉnh Thành</th>
                  <th className="py-3 px-4">Pháp Lý</th>
                  <th className="py-3 px-4">Môi Giới Chốt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-850">
                {filteredTransactions.map(tx => (
                  <tr
                    key={tx.id}
                    onClick={() => setInspectTx(tx)}
                    className="hover:bg-emerald-50/10 dark:hover:bg-slate-850/30 cursor-pointer transition-colors duration-150 border-b border-gray-100 dark:border-slate-850/50"
                  >
                    
                    {/* ID & TYPE BADGE */}
                    <td className="py-4 px-5">
                      <div className="space-y-1.5">
                        <span className="font-mono text-xs font-bold text-gray-400 block dark:text-slate-500">
                          #{tx.id}
                        </span>
                        <div className="flex flex-wrap items-center gap-1">
                          {tx.type === 'sell' ? (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-550/10 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                              Mua Bán
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-500/10 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
                              Cho Thuê
                            </span>
                          )}
                          <span className="px-1.5 py-0.5 rounded text-[10px] bg-gray-100 text-gray-600 dark:bg-slate-800 dark:text-slate-350 font-medium whitespace-nowrap">
                            {getCategoryLabel(tx.category)}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* TITLE & DETAILS */}
                    <td className="py-4 px-4 max-w-sm">
                      <span className="font-bold text-gray-850 dark:text-white block hover:text-emerald-600 transition-colors">
                        {tx.title}
                      </span>
                      <small className="text-gray-400 block truncate mt-0.5 dark:text-slate-450">
                        {tx.address}
                      </small>
                      <span className="text-[10px] text-gray-400 block mt-1">
                        Ngày hoàn thành: <b className="font-semibold text-gray-750 dark:text-slate-300">{tx.completedDate.split('-').reverse().join('/')}</b>
                      </span>
                    </td>

                    {/* PRICE */}
                    <td className="py-4 px-4 text-right">
                      {tx.type === 'sell' ? (
                        <b className="text-emerald-650 dark:text-emerald-400 font-extrabold text-base">
                          {tx.price.toLocaleString('vi-VN')} Tỷ
                        </b>
                      ) : (
                        <b className="text-blue-600 dark:text-blue-400 font-extrabold text-sm">
                          {tx.price.toLocaleString('vi-VN')} Tr/tháng
                        </b>
                      )}
                      <span className="text-[10px] text-gray-400 block">Thực tế GD</span>
                    </td>

                    {/* AREA */}
                    <td className="py-4 px-4 text-right font-semibold text-gray-700 dark:text-slate-300">
                      {tx.area} m²
                      <span className="text-[10px] text-gray-400 block font-normal">
                        {(tx.price / tx.area).toFixed(1)} {tx.type === 'sell' ? 'Tr/m²' : 'K/m²'}
                      </span>
                    </td>

                    {/* PROVINCE DISTRICT */}
                    <td className="py-4 px-4 text-gray-600 dark:text-slate-350">
                      <span className="font-semibold block text-xs">{tx.province}</span>
                      <span className="text-xs text-gray-400">{tx.district}</span>
                    </td>

                    {/* LEGAL */}
                    <td className="py-4 px-4">
                      <span className="px-2 py-1 rounded-full text-xs font-semibold bg-gray-50 border border-gray-150 text-gray-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300">
                        {tx.legal}
                      </span>
                    </td>

                    {/* AGENT */}
                    <td className="py-4 px-4 text-gray-600 dark:text-slate-300 font-medium">
                      {tx.agentName}
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-16 px-4 text-center space-y-3">
            <AlertCircle size={40} className="mx-auto text-gray-305 dark:text-slate-600" />
            <h4 className="text-lg font-bold text-gray-700 dark:text-slate-300">Không tìm thấy giao dịch nào</h4>
            <p className="text-xs text-gray-400 max-w-md mx-auto">
              Không có giao dịch hoàn tất nào phù hợp với các tiêu chí lọc hiện tại của bạn. Vui lòng bấm "Đặt lại bộ lọc" hoặc điền lại giá trị.
            </p>
            <button
              onClick={resetAllFilters}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-200 text-xs font-bold rounded-lg transition-all"
            >
              Xóa bộ lọc tìm kiếm
            </button>
          </div>
        )}

      </section>

      {/* 6. MODAL: REGISTER NEW COMPLETED TRANSACTION */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-gray-100 dark:border-slate-800 relative animate-fade-in">
            
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-slate-800">
              <h3 className="text-lg font-extrabold text-gray-900 dark:text-white flex items-center gap-1.5">
                <PlusCircle size={20} className="text-emerald-600" />
                Đăng Ký Bản Ghi Giao Dịch Mới
              </h3>
              <button
                onClick={() => {
                  setIsAddOpen(false);
                  setFormError('');
                }}
                className="p-1.5 hover:bg-gray-150 dark:hover:bg-slate-800 text-gray-400 hover:text-gray-700 dark:hover:text-white rounded-full transition-all"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleAddSubmit} className="space-y-4 pt-4">
              
              {formError && (
                <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-250 dark:border-rose-900/40 text-rose-600 dark:text-rose-400 text-xs rounded-xl font-medium flex items-center gap-1.5">
                  <AlertCircle size={15} />
                  <span>{formError}</span>
                </div>
              )}

              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Tên giao dịch *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Căn hộ 2PN Vinhomes Green Bay Toà G1"
                  value={newTx.title}
                  onChange={e => setNewTx(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full bg-gray-50 focus:bg-white dark:bg-slate-800 p-2.5 rounded-xl border border-gray-150 dark:border-slate-800 text-sm"
                />
              </div>

              {/* Type & Category */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Loại hình giao dịch *</label>
                  <select
                    value={newTx.type}
                    onChange={e => setNewTx(prev => ({ ...prev, type: e.target.value as PropertyType }))}
                    className="w-full bg-gray-50 dark:bg-slate-800 p-2.5 rounded-xl border border-gray-150 dark:border-slate-800 text-sm font-medium"
                  >
                    <option value="sell">Bán Thổ Cư/Căn Hộ</option>
                    <option value="rent">Hợp Đồng Cho Thuê</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Phân loại BĐS *</label>
                  <select
                    value={newTx.category}
                    onChange={e => setNewTx(prev => ({ ...prev, category: e.target.value as PropertyCategory }))}
                    className="w-full bg-gray-50 dark:bg-slate-800 p-2.5 rounded-xl border border-gray-150 dark:border-slate-800 text-sm font-medium"
                  >
                    <option value="chung_cu">Chung cư</option>
                    <option value="nha_pho">Nhà phố</option>
                    <option value="dat_nen">Đất nền</option>
                    <option value="biet_thu">Biệt thự</option>
                    <option value="shophouse">Shophouse</option>
                  </select>
                </div>
              </div>

              {/* Price & Area */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                    Giá trị ({newTx.type === 'sell' ? 'Tỷ VND' : 'Triệu VND/Tháng'}) *
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    placeholder="Ví dụ: 3.5"
                    value={newTx.price}
                    onChange={e => setNewTx(prev => ({ ...prev, price: e.target.value }))}
                    className="w-full bg-gray-50 focus:bg-white dark:bg-slate-800 p-2.5 rounded-xl border border-gray-150 dark:border-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Diện tích (m²) *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    placeholder="Ví dụ: 75"
                    value={newTx.area}
                    onChange={e => setNewTx(prev => ({ ...prev, area: e.target.value }))}
                    className="w-full bg-gray-50 focus:bg-white dark:bg-slate-800 p-2.5 rounded-xl border border-gray-150 dark:border-slate-800 text-sm"
                  />
                </div>
              </div>

              {/* Location Hierarchy */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Tỉnh/TP *</label>
                  <select
                    value={newTx.province}
                    onChange={e => setNewTx(prev => ({ ...prev, province: e.target.value }))}
                    className="w-full bg-gray-50 dark:bg-slate-800 p-2 rounded-xl text-xs border border-gray-150 dark:border-slate-850"
                  >
                    <option value="Hồ Chí Minh">Hồ Chí Minh</option>
                    <option value="Hà Nội">Hà Nội</option>
                    <option value="Đà Nẵng">Đà Nẵng</option>
                    <option value="Huế">Huế</option>
                    <option value="Khánh Hòa">Khánh Hòa</option>
                    <option value="Bình Thuận">Bình Thuận</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Quận/Huyện *</label>
                  <input
                    type="text"
                    required
                    placeholder="Quận 7 / Long Biên"
                    value={newTx.district}
                    onChange={e => setNewTx(prev => ({ ...prev, district: e.target.value }))}
                    className="w-full bg-gray-50 dark:bg-slate-800 p-2 rounded-xl text-xs border border-gray-150 dark:border-slate-850"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Phường/Xã *</label>
                  <input
                    type="text"
                    required
                    placeholder="Tân Hưng / Việt Hưng"
                    value={newTx.ward}
                    onChange={e => setNewTx(prev => ({ ...prev, ward: e.target.value }))}
                    className="w-full bg-gray-50 dark:bg-slate-800 p-2 rounded-xl text-xs border border-gray-150 dark:border-slate-850"
                  />
                </div>
              </div>

              {/* Address street name */}
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Địa chỉ (Tên đường, toà nhà) *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: 101 Nguyễn Hữu Thọ"
                  value={newTx.address}
                  onChange={e => setNewTx(prev => ({ ...prev, address: e.target.value }))}
                  className="w-full bg-gray-50 focus:bg-white dark:bg-slate-800 p-2.5 rounded-xl border border-gray-150 dark:border-slate-800 text-sm"
                />
              </div>

              {/* Day completed & Legal */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Ngày lập hợp đồng *</label>
                  <input
                    type="date"
                    required
                    value={newTx.completedDate}
                    onChange={e => setNewTx(prev => ({ ...prev, completedDate: e.target.value }))}
                    className="w-full bg-gray-50 dark:bg-slate-800 p-2.5 rounded-xl border border-gray-150 dark:border-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Giấy tờ pháp lý *</label>
                  <select
                    value={newTx.legal}
                    onChange={e => setNewTx(prev => ({ ...prev, legal: e.target.value as any }))}
                    className="w-full bg-gray-50 dark:bg-slate-800 p-2.5 rounded-xl border border-gray-150 dark:border-slate-800 text-sm"
                  >
                    <option value="Sổ hồng">Sổ hồng sở hữu</option>
                    <option value="Sổ đỏ">Sổ đỏ chính chủ</option>
                    <option value="Hợp đồng mua bán">Hợp đồng mua bán (HĐMB)</option>
                    <option value="Chưa sổ">Đang chờ sổ / Chưa sổ</option>
                  </select>
                </div>
              </div>

              {/* Agent and Notes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Môi giới thực hiện *</label>
                  <select
                    value={newTx.agentName}
                    onChange={e => setNewTx(prev => ({ ...prev, agentName: e.target.value }))}
                    className="w-full bg-gray-50 dark:bg-slate-800 p-2.5 rounded-xl border border-gray-150 dark:border-slate-800 text-sm"
                  >
                    <option value="Nguyễn Thành Nam">Nguyễn Thành Nam</option>
                    <option value="Lê Minh Hương">Lê Minh Hương</option>
                    <option value="Trần Hoàng Lâm">Trần Hoàng Lâm</option>
                    <option value="Phạm Quỳnh Chi">Phạm Quỳnh Chi</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Ghi chú giao dịch</label>
                  <input
                    type="text"
                    placeholder="Ví dụ: Giảm nhẹ sang tên..."
                    value={newTx.notes}
                    onChange={e => setNewTx(prev => ({ ...prev, notes: e.target.value }))}
                    className="w-full bg-gray-50 dark:bg-slate-800 p-2.5 rounded-xl border border-gray-150 dark:border-slate-800 text-sm"
                  />
                </div>
              </div>

              {/* Footer Button Submit */}
              <div className="pt-4 border-t border-gray-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddOpen(false);
                    setFormError('');
                  }}
                  className="px-4.5 py-2 hover:bg-gray-100 dark:hover:bg-slate-800 dark:text-slate-300 text-gray-505 rounded-xl text-xs font-bold transition-all"
                >
                  Huỷ bỏ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md transition-all active:scale-95"
                >
                  Xác nhận lưu hồ sơ
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* 7. MODAL: DETAILED RECORD INSPECTION AND REPORT */}
      {inspectTx && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-gray-100 dark:border-slate-800 relative animate-fade-in">
            
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-slate-800">
              <span className="text-xs uppercase font-bold text-gray-400 tracking-wider">Chi Tiết Hồ Sơ Công Chứng Giao Dịch #{inspectTx.id}</span>
              <button
                onClick={() => setInspectTx(null)}
                className="p-1.5 hover:bg-gray-150 dark:hover:bg-slate-800 text-gray-400 hover:text-gray-700 dark:hover:text-white rounded-full transition-all"
              >
                <X size={18} />
              </button>
            </div>

            {/* Content info */}
            <div className="space-y-6 pt-5">
              
              {/* Type Category Titles */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-1.5">
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                    inspectTx.type === 'sell' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-blue-500/10 text-blue-600'
                  }`}>
                    {inspectTx.type === 'sell' ? 'Giao dịch mua bán' : 'Hợp đồng cho thuê'}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-350">
                    {getCategoryLabel(inspectTx.category)}
                  </span>
                </div>
                <h4 className="text-xl font-bold text-gray-900 dark:text-white">{inspectTx.title}</h4>
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  <MapPin size={13} className="text-gray-400" /> {inspectTx.address}
                </p>
              </div>

              {/* Key numbers grid */}
              <div className="grid grid-cols-3 gap-3 bg-gray-50 dark:bg-slate-850 p-4 rounded-2xl">
                <div className="text-center border-r border-gray-200 dark:border-slate-800">
                  <span className="block text-[10px] text-gray-400 uppercase font-black tracking-wider">Giá trị thực tế</span>
                  <strong className="text-lg font-extrabold text-emerald-650 dark:text-emerald-400 block mt-0.5">
                    {inspectTx.price.toLocaleString('vi-VN')} {inspectTx.priceUnit === 'Billion' ? 'Tỷ VND' : 'Tr/tháng'}
                  </strong>
                </div>
                <div className="text-center border-r border-gray-200 dark:border-slate-800">
                  <span className="block text-[10px] text-gray-400 uppercase font-black tracking-wider">Diện tích sử dụng</span>
                  <strong className="text-lg font-extrabold text-gray-800 dark:text-white block mt-0.5">
                    {inspectTx.area} m²
                  </strong>
                </div>
                <div className="text-center">
                  <span className="block text-[10px] text-gray-400 uppercase font-black tracking-wider">Đơn giá trị</span>
                  <strong className="text-lg font-extrabold text-blue-600 dark:text-blue-400 block mt-0.5">
                    {(inspectTx.price / inspectTx.area).toFixed(1)} {inspectTx.type === 'sell' ? 'Tr/m²' : 'K/m²'}
                  </strong>
                </div>
              </div>

              {/* Specific detail logs */}
              <div className="space-y-3.5 text-sm" id="audit-specifics">
                <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-slate-850">
                  <span className="text-gray-400 text-xs font-medium">Bố trí hồ sơ pháp lý:</span>
                  <span className="font-semibold text-gray-800 dark:text-slate-200 text-xs bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded text-emerald-600">{inspectTx.legal}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-slate-850">
                  <span className="text-gray-400 text-xs font-medium">Ngày ký công chứng:</span>
                  <span className="font-medium text-gray-800 dark:text-slate-100 text-xs">{inspectTx.completedDate.split('-').reverse().join(' / ')}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-slate-850">
                  <span className="text-gray-400 text-xs font-medium">Môi giới phụ trách ký:</span>
                  <span className="font-semibold text-gray-800 dark:text-slate-100 text-xs">{inspectTx.agentName}</span>
                </div>
                <div className="py-2.5">
                  <span className="text-gray-400 text-xs font-bold uppercase block tracking-wider mb-1">Ghi chú & Phân tích cơ hội:</span>
                  <p className="bg-gray-50 dark:bg-slate-850 p-3 rounded-xl text-gray-700 dark:text-slate-300 text-xs leading-relaxed italic border-l-2 border-emerald-500">
                    {inspectTx.notes || 'Không ghi nhận thông tin lưu ý phụ trội. Thủ tục sang tên hoàn thành nhanh chóng.'}
                  </p>
                </div>
              </div>

              {/* Footer action buttons */}
              <div className="pt-4 border-t border-gray-100 dark:border-slate-800 flex justify-end">
                <button
                  type="button"
                  onClick={() => setInspectTx(null)}
                  className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 font-semibold text-xs text-gray-800 dark:text-slate-200 rounded-xl transition-all"
                >
                  Đóng hồ sơ chi tiết
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
