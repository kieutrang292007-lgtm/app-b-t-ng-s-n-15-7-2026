import React, { useState } from 'react';
import { LayoutDashboard, Users, TrendingUp, Building2, Eye, Calendar, PlusCircle, ArrowRight, CheckCircle2, DollarSign, ListOrdered } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { mockLeads } from '../data/mockData';
import { Lead, LeadStatus } from '../types';

export default function DashboardCRMTab() {
  const [pipelineLeads, setPipelineLeads] = useState<Lead[]>(mockLeads);
  const [timeFilter, setTimeFilter] = useState<'day' | 'week' | 'month' | 'year'>('month');

  // KPI calculations
  const kpiData = {
    listings: 24,
    leads: pipelineLeads.length + 42,
    views: 18450,
    revenue: 128.5 // Million VND
  };

  // Graphical Chart Data based on toggle periods
  const chartDatasets = {
    day: [
      { name: '08:00', views: 420, leads: 2, revenue: 5.5 },
      { name: '10:00', views: 880, leads: 5, revenue: 12.0 },
      { name: '12:00', views: 1250, leads: 8, revenue: 15.0 },
      { name: '14:00', views: 980, leads: 4, revenue: 8.5 },
      { name: '16:00', views: 1450, leads: 11, revenue: 24.0 },
      { name: '18:00', views: 1950, leads: 15, revenue: 35.0 },
      { name: '20:00', views: 2400, leads: 22, revenue: 45.0 },
    ],
    week: [
      { name: 'Thứ 2', views: 1800, leads: 12, revenue: 18.0 },
      { name: 'Thứ 3', views: 2400, leads: 16, revenue: 22.5 },
      { name: 'Thứ 4', views: 2100, leads: 14, revenue: 20.0 },
      { name: 'Thứ 5', views: 2900, leads: 22, revenue: 31.0 },
      { name: 'Thứ 6', views: 3400, leads: 28, revenue: 45.0 },
      { name: 'Thứ 7', views: 4800, leads: 45, revenue: 68.0 },
      { name: 'Chủ Nhật', views: 5200, leads: 52, revenue: 75.0 },
    ],
    month: [
      { name: 'Tuần 1', views: 8400, leads: 48, revenue: 42.5 },
      { name: 'Tuần 2', views: 12500, leads: 72, revenue: 65.0 },
      { name: 'Tuần 3', views: 14200, leads: 85, revenue: 89.2 },
      { name: 'Tuần 4', views: 18450, leads: 124, revenue: 128.5 },
    ],
    year: [
      { name: 'Quý 1', views: 32000, leads: 180, revenue: 280 },
      { name: 'Quý 2', views: 48000, leads: 290, revenue: 450 },
      { name: 'Quý 3', views: 64000, leads: 410, revenue: 620 },
      { name: 'Quý 4', views: 89000, leads: 620, revenue: 980 },
    ]
  };

  const activeChartData = chartDatasets[timeFilter];

  // Pipeline moving logic
  const moveLeadStatus = (leadId: string, currentStatus: LeadStatus) => {
    const statuses: LeadStatus[] = ['new', 'contacted', 'interested', 'negotiation', 'closed'];
    const currentIdx = statuses.indexOf(currentStatus);
    if (currentIdx !== -1 && currentIdx < statuses.length - 1) {
      const nextStatus = statuses[currentIdx + 1];
      setPipelineLeads(prev =>
        prev.map(l => l.id === leadId ? { ...l, status: nextStatus } : l)
      );
    }
  };

  const deleteLead = (leadId: string) => {
    setPipelineLeads(prev => prev.filter(l => l.id !== leadId));
  };

  // Pipeline Columns
  const pipelineColumns: { id: LeadStatus; label: string; color: string; bg: string }[] = [
    { id: 'new', label: 'Cơ hội mới', color: 'border-blue-500 text-blue-700', bg: 'bg-blue-500/5' },
    { id: 'contacted', label: 'Đã kết nối', color: 'border-amber-500 text-amber-700', bg: 'bg-amber-500/5' },
    { id: 'interested', label: 'Quan tâm cao', color: 'border-purple-500 text-purple-700', bg: 'bg-purple-500/5' },
    { id: 'negotiation', label: 'Thương thảo', color: 'border-rose-500 text-rose-700 border-2', bg: 'bg-rose-500/5' },
    { id: 'closed', label: 'Thu giao dịch', color: 'border-emerald-500 text-emerald-700', bg: 'bg-emerald-500/10' }
  ];

  return (
    <div className="space-y-8 pb-16" id="dashboard-crm-container">
      
      {/* Tab Header title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white flex items-center gap-2">
            <LayoutDashboard size={28} className="text-emerald-600" />
            Bảng Thống Kê & CRM Môi Giới
          </h1>
          <p className="text-gray-500 dark:text-slate-400 text-xs sm:text-sm">
            Thống kê tiến trình doanh thu ký gửi và quản trị phễu chuyển đổi thông tin khách hàng tiềm năng.
          </p>
        </div>

        {/* Period selection */}
        <div className="flex bg-gray-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold" id="dashboard-filter-toggles">
          {[
            { id: 'day', label: 'Ngày' },
            { id: 'week', label: 'Tuần' },
            { id: 'month', label: 'Tháng' },
            { id: 'year', label: 'Năm' }
          ].map(period => (
            <button
              key={period.id}
              onClick={() => setTimeFilter(period.id as any)}
              className={`px-3.5 py-1.5 rounded-lg transition-all ${
                timeFilter === period.id 
                  ? 'bg-emerald-600 text-white shadow-xs' 
                  : 'text-gray-500 hover:text-gray-800 dark:text-slate-400 text-slate-300'
              }`}
            >
              {period.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. KPIs Grid cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="kpi-cards-grid">
        
        {/* Total Listings */}
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 p-4 rounded-xl shadow-xs flex items-center gap-3.5">
          <div className="p-3 bg-blue-500/10 text-blue-600 rounded-lg">
            <Building2 size={20} />
          </div>
          <div>
            <span className="block text-[10px] uppercase font-bold text-gray-400 tracking-wider">BĐS quản lý</span>
            <strong className="text-lg font-extrabold text-gray-850 dark:text-white">{kpiData.listings} căn</strong>
          </div>
        </div>

        {/* Views */}
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 p-4 rounded-xl shadow-xs flex items-center gap-3.5">
          <div className="p-3 bg-purple-500/10 text-purple-600 rounded-lg">
            <Eye size={20} />
          </div>
          <div>
            <span className="block text-[10px] uppercase font-bold text-gray-400 tracking-wider">Tổng truy cập</span>
            <strong className="text-lg font-extrabold text-gray-850 dark:text-white">{kpiData.views.toLocaleString()} lượt</strong>
          </div>
        </div>

        {/* Leads */}
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 p-4 rounded-xl shadow-xs flex items-center gap-3.5">
          <div className="p-3 bg-amber-500/10 text-amber-600 rounded-lg">
            <Users size={20} />
          </div>
          <div>
            <span className="block text-[10px] uppercase font-bold text-gray-400 tracking-wider">Khách CRM Leads</span>
            <strong className="text-lg font-extrabold text-gray-850 dark:text-white">{kpiData.leads} Leads</strong>
          </div>
        </div>

        {/* Revenue */}
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 p-4 rounded-xl shadow-xs flex items-center gap-3.5">
          <div className="p-3 bg-emerald-500/10 text-emerald-600 rounded-lg">
            <DollarSign size={20} />
          </div>
          <div>
            <span className="block text-[10px] uppercase font-bold text-gray-400 tracking-wider">Tông Doanh thu</span>
            <strong className="text-lg font-extrabold text-gray-850 dark:text-white">{kpiData.revenue} Tr VNĐ</strong>
          </div>
        </div>

      </section>

      {/* 2. Analytical Charts using Recharts */}
      <section className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 p-5 rounded-2xl shadow-xs space-y-4" id="charts-panel">
        <div className="flex justify-between items-center flex-wrap gap-2">
          <h3 className="font-extrabold text-xs text-gray-800 dark:text-slate-100 uppercase tracking-widest flex items-center gap-1.5">
            <TrendingUp size={15} className="text-emerald-600" />
            Biểu đồ động tăng trưởng chuyển đổi
          </h3>
          <span className="text-[10px] font-semibold text-gray-400 dark:text-emerald-400">
            Cập nhật đồng bộ thời gian thực chu kỳ {timeFilter === 'month' ? 'Tháng 06/2026' : timeFilter}
          </span>
        </div>

        <div className="h-64 sm:h-72 w-full text-xs" id="chart-mount-canvas">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={activeChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#fbbf24" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-gray-100 dark:stroke-slate-800" />
              <XAxis dataKey="name" stroke="#888" fontSize={9} tickLine={false} />
              <YAxis yAxisId="left" stroke="#888" fontSize={9} tickLine={false} />
              <YAxis yAxisId="right" orientation="right" stroke="#888" fontSize={9} tickLine={false} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1e293b', 
                  borderRadius: '12px', 
                  border: 'none', 
                  color: '#fff', 
                  fontSize: '11px',
                  fontWeight: 'bold' 
                }} 
              />
              <Area yAxisId="left" type="monotone" dataKey="views" name="Lượt xem" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorViews)" />
              <Area yAxisId="right" type="monotone" dataKey="revenue" name="Doanh thu (Triệu)" stroke="#fbbf24" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* 3. CRM Kanban Board pipeline */}
      <section className="space-y-4" id="crm-kanban-board">
        <div>
          <h3 className="font-extrabold text-sm text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <Users size={18} className="text-emerald-600" />
            Đường ống Chăm Sóc Khách Hàng (CRM Leads Pipeline)
          </h3>
          <p className="text-gray-500 dark:text-slate-400 text-xs">Phác họa hành trình từ khi định giá cho tới các cuộc hẹn xem nhà thực tế và chốt hợp đồng.</p>
        </div>

        {/* 5 columns Grid flow */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 overflow-x-auto pb-4" id="kanban-columns-grid">
          {pipelineColumns.map((col) => {
            const leadsInCol = pipelineLeads.filter(l => l.status === col.id);
            return (
              <div 
                key={col.id} 
                className={`p-3 rounded-2xl border flex flex-col justify-between shrink-0 min-w-[190px] h-full min-h-[380px] ${col.bg} ${col.id === 'negotiation' ? 'border-rose-450' : 'border-gray-150/80 dark:border-slate-800'}`}
              >
                {/* Column header */}
                <div className="flex justify-between items-center border-b border-gray-100 dark:border-slate-800/80 pb-2 mb-3">
                  <span className="font-extrabold text-[11px] uppercase tracking-wide text-gray-700 dark:text-slate-250 leading-tight">
                    {col.label}
                  </span>
                  <span className="bg-slate-900 text-white dark:bg-slate-850 px-2 py-0.5 rounded-full text-[9px] font-bold">
                    {leadsInCol.length}
                  </span>
                </div>

                {/* Cards Body list */}
                <div className="flex-1 space-y-3 max-h-[460px] overflow-y-auto pr-1">
                  {leadsInCol.map((lead) => (
                    <div 
                      key={lead.id}
                      className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 p-3 rounded-xl shadow-xs space-y-2 group transition-all hover:border-emerald-500 text-xs"
                    >
                      <div className="space-y-0.5">
                        <strong className="font-black text-gray-800 dark:text-white block truncate leading-tight">{lead.name}</strong>
                        <span className="text-[10px] text-gray-400 block font-mono">{lead.phone}</span>
                      </div>
                      <p className="text-[10.5px] text-gray-500 leading-relaxed font-semibold dark:text-slate-350 line-clamp-2">
                        {lead.note}
                      </p>
                      
                      {/* Badge detail stats */}
                      <div className="flex justify-between items-center text-[10px] border-t border-gray-50 dark:border-slate-800 pt-2 flex-wrap gap-1">
                        <span className="bg-gray-100 text-gray-650 dark:bg-slate-800 dark:text-slate-350 px-1.5 py-0.5 rounded">
                          {lead.budget}
                        </span>
                        <span className="text-[9px] text-gray-400">
                          {lead.createdDate}
                        </span>
                      </div>

                      {/* Interactive Trigger to advance stage or delete */}
                      <div className="flex justify-between items-center pt-2 border-t border-gray-50 dark:border-slate-800/60 mt-1 flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => deleteLead(lead.id)}
                          className="text-[9px] text-rose-500 hover:underline"
                        >
                          Xóa
                        </button>
                        
                        {col.id !== 'closed' && (
                          <button
                            type="button"
                            onClick={() => moveLeadStatus(lead.id, lead.status)}
                            className="text-[9px] text-emerald-600 hover:underline font-bold flex items-center gap-0.5"
                          >
                            Dịch chuyển <ArrowRight size={10} />
                          </button>
                        )}
                        {col.id === 'closed' && (
                          <span className="text-[8.5px] font-black text-emerald-600 flex items-center gap-0.5 uppercase tracking-wide">
                            <CheckCircle2 size={10} /> Thành công
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                  {leadsInCol.length === 0 && (
                    <div className="py-8 text-center text-gray-400 text-[10px] italic">
                      Không có khách hàng ở cột này
                    </div>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
}
