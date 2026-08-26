import React, { useState, useRef, useEffect } from 'react';
import { Send, Phone, MessageCircle, AlertCircle, Sparkles, Star, UserCheck, CheckCheck } from 'lucide-react';
import { mockAgents, mockListings } from '../data/mockData';
import { Agent, Listing, Message } from '../types';

export default function ChatTab() {
  const [selectedAgent, setSelectedAgent] = useState<Agent>(mockAgents[0]);
  const [selectedListing, setSelectedListing] = useState<Listing>(mockListings[0]);
  
  // Chat message histories, separated per Agent ID
  const [chats, setChats] = useState<Record<string, Message[]>>({
    a1: [
      { id: '1', senderId: 'a1', senderName: 'Nguyễn Thành Nam', senderAvatar: mockAgents[0].avatar, text: 'Chào anh/chị! Em là Thành Nam bên môi giới Thảo Điền. Anh/chị đang có nhu cầu tìm mua hay gửi bán căn hộ khu vực này ạ?', timestamp: '09:30' }
    ],
    a2: [
      { id: '1', senderId: 'a2', senderName: 'Lê Minh Hương', senderAvatar: mockAgents[1].avatar, text: 'Dạ, em Hương xin phép gửi anh/chị thông tin chính xác về căn nhà mặt tiền Phan Xích Long ạ. Căn này vừa mới gửi bán độc quyền bên em.', timestamp: 'Hôm qua' }
    ],
    a3: [
      { id: '1', senderId: 'a3', senderName: 'Trần Hoàng Lâm', senderAvatar: mockAgents[2].avatar, text: 'Hệ thống đã nhận được cấu hình định giá của anh/chị về mảnh đất ngõ Xuân Phú. Em sẵn sàng kết bạn Zalo để gửi sổ đỏ cụ thể cho mình nhé.', timestamp: '3 ngày trước' }
    ],
    a4: [
      { id: '1', senderId: 'a4', senderName: 'Phạm Quỳnh Chi', senderAvatar: mockAgents[3].avatar, text: 'Chào anh/chị, em sẵn sàng tư vấn về căn biệt thự sân vườn Vinhomes Riverside hoàng gia này ạ.', timestamp: 'Tuần trước' }
    ],
  });

  const [inputVal, setInputVal] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentMessages = chats[selectedAgent.id] || [];

  // Scroll to bottom whenever messages list is updated
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentMessages, isTyping]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inputVal.trim() === '') return;

    const userMsgText = inputVal;
    setInputVal('');

    const timeString = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    
    // 1. Post User's message
    const newUserMsg: Message = {
      id: Math.random().toString(),
      senderId: 'user',
      senderName: 'Khách hàng',
      senderAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100',
      text: userMsgText,
      timestamp: timeString
    };

    const updatedHistory = [...currentMessages, newUserMsg];
    setChats(prev => ({
      ...prev,
      [selectedAgent.id]: updatedHistory
    }));

    // Begin AI Bot reply flow
    setIsTyping(true);

    try {
      const response = await fetch('/api/gemini/chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          listingTitle: selectedListing.title,
          listingDetails: `${selectedListing.description}\nGiá: ${selectedListing.price} Tỷ\nDiệc tích: ${selectedListing.area}m2\nĐịa chỉ: ${selectedListing.address}`,
          chatHistory: updatedHistory.slice(-5), // send last 5 messages for conversation continuity
          userMessage: userMsgText,
          brokerName: selectedAgent.name
        })
      });
      const data = await response.json();
      
      const botReplyText = data.reply || `Dạ em đã nhận được tin nhắn từ anh/chị về căn hộ "${selectedListing.title}". Lượng quan tâm căn này hiện rất lớn. Anh/chị rảnh lúc nào để em đưa qua coi nhà trực tiếp nhé!`;

      const botMsg: Message = {
        id: Math.random().toString(),
        senderId: selectedAgent.id,
        senderName: selectedAgent.name,
        senderAvatar: selectedAgent.avatar,
        text: botReplyText,
        timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        isAi: true
      };

      setChats(prev => ({
        ...prev,
        [selectedAgent.id]: [...prev[selectedAgent.id], botMsg]
      }));

    } catch (err) {
      console.error("Error communicating with AI broker chatbot:", err);
      // Friendly manual default bubble
      const errorBotMsg: Message = {
        id: Math.random().toString(),
        senderId: selectedAgent.id,
        senderName: selectedAgent.name,
        senderAvatar: selectedAgent.avatar,
        text: `Dạ hiện tại điện thoại em hơi yếu sóng ở khu vực dự án. Anh/chị có tiện add Zalo của em (${selectedAgent.phone}) để em gọi tư vấn trao đổi thêm nhanh nhất không ạ? Cảm ơn anh/chị!`,
        timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      };

      setChats(prev => ({
        ...prev,
        [selectedAgent.id]: [...prev[selectedAgent.id], errorBotMsg]
      }));
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-140px)] border border-gray-150 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm" id="chat-tab-container">
      
      {/* 1. Left Agents Panel (Scrollable) */}
      <aside className="w-80 border-r border-gray-150 dark:border-slate-800 flex flex-col h-full bg-gray-50/50 dark:bg-slate-950/20" id="chat-agents-list">
        <div className="p-4 border-b border-gray-150 dark:border-slate-800 shrink-0">
          <h3 className="font-extrabold text-sm text-gray-800 dark:text-white uppercase tracking-wider">Hội thoại Ký gửi</h3>
          <p className="text-[10px] text-gray-400 mt-0.5">Liên kết đàm thoại trực tiếp với các môi giới quản lý</p>
        </div>

        {/* List of brokers */}
        <div className="flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-slate-850" id="agent-items-scroll">
          {mockAgents.map((agent) => {
            const isSelected = selectedAgent.id === agent.id;
            const lastMsg = chats[agent.id]?.[chats[agent.id].length - 1];
            return (
              <div
                key={agent.id}
                onClick={() => setSelectedAgent(agent)}
                className={`p-3.5 flex gap-3 cursor-pointer transition-all ${
                  isSelected ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-l-4 border-emerald-600' : 'hover:bg-gray-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <div className="relative shrink-0">
                  <img src={agent.avatar} alt="" className="w-10 h-10 rounded-full object-cover" />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between items-baseline">
                    <span className="font-bold text-xs truncate text-gray-800 dark:text-slate-100">{agent.name}</span>
                    <span className="text-[9px] text-gray-400 font-mono">{lastMsg?.timestamp || 'Hôm nay'}</span>
                  </div>
                  <p className="text-[10.5px] text-gray-400 truncate mt-0.5 leading-snug">
                    {lastMsg?.text || 'Đang chờ tin nhắn mới...'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      {/* 2. Main Active Chat Content Area (Scrollable messages + actions) */}
      <section className="flex-1 flex flex-col h-full bg-gray-50/20 dark:bg-slate-900" id="active-chat-screen">
        
        {/* Chat window Header */}
        <div className="p-3 bg-white dark:bg-slate-900 border-b border-gray-150 dark:border-slate-800 flex justify-between items-center shrink-0 flex-wrap gap-2" id="chat-active-header">
          <div className="flex items-center gap-3">
            <img src={selectedAgent.avatar} alt="" className="w-10 h-10 rounded-full object-cover" />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xs text-gray-800 dark:text-slate-100">{selectedAgent.name}</span>
                <span className="inline-flex items-center gap-0.5 text-[9px] text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded font-bold">
                  <Star size={9} className="fill-amber-600" /> {selectedAgent.rating}
                </span>
              </div>
              <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">Môi giới số • Trực tuyến hoạt động (AI)</p>
            </div>
          </div>

          {/* Quick Real Zalo / Whatsapp Action CTA Buttons */}
          <div className="flex items-center gap-2">
            <a 
              href={`https://zalo.me/${selectedAgent.zalo}`} 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center gap-1 text-[10.5px] bg-emerald-50 hover:bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-250 py-1.5 px-3 rounded-lg font-bold"
            >
              <Phone size={12} />
              Zalo: {selectedAgent.phone}
            </a>
            <div className="hidden sm:block">
              <select
                value={selectedListing.id}
                onChange={(e) => {
                  const item = mockListings.find(l => l.id === e.target.value);
                  if (item) setSelectedListing(item);
                }}
                className="text-[10px] font-bold py-1.5 px-2 border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-850 rounded-lg max-w-[160px] truncate"
              >
                {mockListings.map(l => (
                  <option key={l.id} value={l.id}>{l.title}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Property focus contextual banner */}
        <div className="bg-emerald-500/5 px-4 py-2 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-gray-500 hover:opacity-90 dark:text-slate-400 shrink-0 select-none">
          <p className="truncate mr-4">
            Đang ký gửi xem xét tài sản: <strong className="text-gray-700 dark:text-slate-200">"{selectedListing.title}"</strong> ({selectedListing.price} Tỷ)
          </p>
          <span className="shrink-0 bg-emerald-600 text-white font-mono font-bold px-1.5 py-0.5 rounded text-[8.5px] uppercase">
            Sản phẩm Focus
          </span>
        </div>

        {/* Chat Conversation Stream panel */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4" id="chat-conversations-stream">
          {currentMessages.map((msg) => {
            const isMe = msg.senderId === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-[80%] ${isMe ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                {/* Avatar bubble icon */}
                {!isMe && (
                  <img src={msg.senderAvatar} alt="" className="w-8 h-8 rounded-full object-cover shrink-0 align-top mt-1" />
                )}
                
                {/* Bubble Body layout */}
                <div className="space-y-1">
                  <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                    isMe 
                      ? 'bg-emerald-600 text-white rounded-tr-none shadow-sm' 
                      : 'bg-white border border-gray-200 text-gray-800 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-250 rounded-tl-none shadow-xs'
                  }`}>
                    {msg.text}
                    {msg.isAi && (
                      <span className="block text-[8px] tracking-widest font-bold uppercase text-emerald-600 mt-1.5 text-right flex items-center justify-end gap-0.5 font-mono select-none">
                        <Sparkles size={8} /> Tư vấn nhanh AI
                      </span>
                    )}
                  </div>
                  <div className={`text-[9px] text-gray-400 font-mono px-1 flex items-center gap-0.5 ${isMe ? 'justify-end' : ''}`}>
                    <span>{msg.timestamp}</span>
                    {isMe && <CheckCheck size={10} className="text-emerald-500" />}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Typing state mock */}
          {isTyping && (
            <div className="flex gap-3 max-w-[80%] mr-auto">
              <img src={selectedAgent.avatar} alt="" className="w-8 h-8 rounded-full object-cover shrink-0" />
              <div className="bg-white border border-gray-200 dark:bg-slate-800 dark:border-slate-700 p-3 rounded-2xl rounded-tl-none shadow-xs text-xs flex items-center gap-1 text-gray-400">
                <span className="animate-bounce">●</span>
                <span className="animate-bounce [animation-delay:0.2s]">●</span>
                <span className="animate-bounce [animation-delay:0.4s]">●</span>
                <span className="ml-1 text-[10px] font-mono select-none">Môi giới AI đang soạn câu trả lời...</span>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input Composers Form */}
        <form 
          onSubmit={handleSendMessage}
          className="p-3 bg-white dark:bg-slate-900 border-t border-gray-150 dark:border-slate-800 flex gap-2 items-center shrink-0"
          id="chat-composer-form"
        >
          <input
            type="text"
            placeholder="Đặt câu hỏi về pháp lý, giá bán, hạ tầng lân cận hoặc đặt lịch coi nhà..."
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            disabled={isTyping}
            className="flex-1 py-2.5 px-4 bg-gray-50 border border-gray-200 dark:bg-slate-850 dark:border-slate-750 dark:text-slate-100 rounded-xl outline-none text-xs focus:ring-1 focus:ring-emerald-500 font-semibold"
          />
          <button
            type="submit"
            disabled={isTyping || inputVal.trim() === ''}
            className="p-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white rounded-xl shadow-md cursor-pointer shrink-0 transition-all active:scale-95 flex items-center justify-center"
            aria-label="Send Message"
          >
            <Send size={15} />
          </button>
        </form>

      </section>

    </div>
  );
}
