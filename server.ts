import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini safely, handling eventual key errors gracefully
let ai: GoogleGenAI | null = null;
const apiKey = process.env.GEMINI_API_KEY;

if (apiKey) {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini API successfully initialized on server.");
  } catch (err) {
    console.error("Failed to initialize Gemini API Client:", err);
  }
} else {
  console.warn("⚠️ Warning: GEMINI_API_KEY is not defined in the environment. AI features will operate in rich demonstration fallback mode.");
}

// 1. API: Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", geminiConfigured: !!ai });
});

// 1.1 Proxy BDS real backend API: GET /api/danh-sach
app.get("/api/danh-sach", async (req, res) => {
  try {
    const page = req.query.page || 1;
    const limit = req.query.limit || 20;
    const url = `https://backend-bds.onrender.com/api/danh-sach?page=${page}&limit=${limit}`;
    const response = await fetch(url, {
      headers: { "Accept": "application/json" }
    });
    const data = await response.json();
    res.json(data);
  } catch (error: any) {
    console.error("Proxy /api/danh-sach error:", error);
    res.status(500).json({ status: "error", message: error.message });
  }
});

// 1.2 Proxy BDS real backend API: POST /api/dinh-gia
app.post("/api/dinh-gia", async (req, res) => {
  try {
    const { province, area } = req.body;
    const response = await fetch("https://backend-bds.onrender.com/api/dinh-gia", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        province: String(province || "").trim(),
        area: typeof area === "number" ? area : parseFloat(area)
      })
    });
    const data = await response.json();
    res.json(data);
  } catch (error: any) {
    console.error("Proxy /api/dinh-gia error:", error);
    res.status(500).json({ status: "error", message: error.message });
  }
});

// 2. API: AI Valuation
app.post("/api/gemini/valuation", async (req, res) => {
  const query = req.body;
  if (!query) {
    res.status(400).json({ error: "Yêu cầu cung cấp dữ liệu định giá" });
    return;
  }

  const prompt = `Bạn là một chuyên gia thẩm định giá bất động sản hàng đầu tại Việt Nam, đặc biệt am hiểu các thị trường sốt nóng như Hà Nội, TP.HCM, Đà Nẵng, Huế, v.v.
Hãy phân tích và định giá bất động sản theo thông tin sau:
- Loại bất động sản: ${query.category === 'chung_cu' ? 'Chung cư' : query.category === 'nha_pho' ? 'Nhà phố' : query.category === 'dat_nen' ? 'Đất nền' : query.category === 'biet_thu' ? 'Biệt thự' : 'Khác'}
- Hình thức: ${query.type === 'sell' ? 'Bán' : 'Cho thuê'}
- Địa điểm: ${query.address}, Ward: ${query.ward}, District: ${query.district}, Province: ${query.province}
- Diện tích: ${query.area} m2
- Độ rộng đường/hẻm trước nhà: ${query.streetWidth || 'N/A'} m
- Mặt tiền chính: ${query.frontage ? 'Có (Mặt tiền chính)' : 'Không (Trong ngõ hẻm)'}
- Số tầng: ${query.floors || 'N/A'}
- Số phòng ngủ: ${query.bedrooms || 'N/A'}, Số nhà vệ sinh: ${query.bathrooms || 'N/A'}
- Tình trạng pháp lý: ${query.legal || 'Sổ hồng'}
- Hướng nhà: ${query.direction || 'N/A'}

Hãy đưa ra một báo cáo định giá bằng TIẾNG VIỆT chân thực và chính xác cao dựa trên giá giao dịch chung của khu vực đó vào năm 2026.
Yêu cầu kết quả định giá phản ánh đúng đơn vị tiền tệ:
- Nếu hình thức là Bán: đơn vị Tỷ VNĐ (ví dụ: giá nằm trong khoảng 3.2 Tỷ đến 3.6 Tỷ VNĐ, giá trung bình m2 là Triệu VNĐ/m2, ví dụ 35 Triệu/m2).
- Nếu hình thức là Cho thuê: đơn vị Triệu VNĐ/tháng (ví dụ: giá thuê từ 8.5 đến 10 Triệu/tháng, giá trung bình m2 là Nghìn VNĐ/m2/tháng).

Đưa ra tối thiểu 3 yếu tố trực tiếp ảnh hưởng (tích cực/tiêu cực/trung lập) có tính chân thực cao, và đưa ra 3 bất động sản thực tế/lân cận để so sánh đối chiếu có thật hoặc tựa thật ở khu vực đó.`;

  if (!ai) {
    // Elegant fallback simulation if Gemini API Key is missing, protecting the UX
    const calculatedPrice = Math.max(0.8, (query.area * 0.045) + (query.frontage ? 2.5 : 0) + (query.floors ? query.floors * 0.4 : 0));
    const normalizedPrice = Math.round(calculatedPrice * 10) / 10;
    const recommendedPrice = normalizedPrice;
    const estMin = Math.round((normalizedPrice * 0.9) * 10) / 10;
    const estMax = Math.round((normalizedPrice * 1.1) * 10) / 10;
    const pricePerM2 = Math.round((recommendedPrice * 1000 / query.area) * 10) / 10;

    setTimeout(() => {
      res.json({
        estimatedPriceMin: estMin,
        estimatedPriceMax: estMax,
        recommendedPrice: recommendedPrice,
        pricePerM2: pricePerM2,
        confidenceScore: 82,
        marketTrend: 'up',
        liquidityRating: 'medium',
        factors: [
          { name: "Vị trí địa lý thuận lợi", impact: "positive", description: `Nằm tại khu vực tiện ích phát triển ${query.district}, kết nối nhanh chóng.` },
          { name: "Yếu tố mặt tiền kinh doanh", impact: query.frontage ? "positive" : "neutral", description: query.frontage ? "Đường lớn kinh doanh sầm uất, đỗ ô tô tiện lợi." : "Trong ngõ hẻm yên tĩnh nhưng phần nào hạn chế kinh doanh trực tiếp." },
          { name: "Pháp lý hoàn thiện", impact: "positive", description: `Tình trạng pháp lý (${query.legal}) giúp sản phẩm có độ tin cậy và ưu tiên cao.` }
        ],
        comparativeListings: [
          { address: `Đường chính gần đó, ${query.district}`, area: query.area, price: Math.round(recommendedPrice * 0.95 * 10) / 10, similarity: "90% tương đồng" },
          { address: `Ngõ phố liền kề, ${query.district}`, area: query.area - 10, price: Math.round(recommendedPrice * 0.82 * 10) / 10, similarity: "85% tương đồng" },
          { address: `Dự án mặt ngoài, ${query.district}`, area: query.area + 20, price: Math.round(recommendedPrice * 1.15 * 10) / 10, similarity: "80% tương đồng" }
        ],
        expertAdvice: "Bất động sản này sở hữu ưu thế rõ nét về pháp lý và quy hoạch. Khuyến nghị nhà đầu tư có thể giải ngân nếu thương lượng được mức giá mua sát biên biên tối thiểu. Nên kiểm tra thêm quy hoạch lộ giới hẻm trước khi quyết định ký hợp đồng cọc."
      });
    }, 1000);
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            estimatedPriceMin: { type: Type.NUMBER, description: "Giá trị ước lượng tối thiểu" },
            estimatedPriceMax: { type: Type.NUMBER, description: "Giá trị ước lượng tối đa" },
            recommendedPrice: { type: Type.NUMBER, description: "Giá khuyến nghị thương lượng" },
            pricePerM2: { type: Type.NUMBER, description: "Đơn giá trung bình mét vuông" },
            confidenceScore: { type: Type.INTEGER, description: "Độ tin cậy định giá (%)" },
            marketTrend: { type: Type.STRING, description: "Xu hướng: 'up' | 'stable' | 'down'" },
            liquidityRating: { type: Type.STRING, description: "Thanh khoản: 'high' | 'medium' | 'low'" },
            factors: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  impact: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["name", "impact", "description"]
              }
            },
            comparativeListings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  address: { type: Type.STRING },
                  area: { type: Type.NUMBER },
                  price: { type: Type.NUMBER },
                  similarity: { type: Type.STRING }
                },
                required: ["address", "area", "price", "similarity"]
              }
            },
            expertAdvice: { type: Type.STRING }
          },
          required: [
            "estimatedPriceMin",
            "estimatedPriceMax",
            "recommendedPrice",
            "pricePerM2",
            "confidenceScore",
            "marketTrend",
            "liquidityRating",
            "factors",
            "comparativeListings",
            "expertAdvice"
          ]
        }
      }
    });

    const text = response.text;
    res.json(JSON.parse(text || "{}"));
  } catch (error: any) {
    console.error("Gemini valuation route error:", error);
    res.status(500).json({ error: "Lỗi thẩm định hệ thống AI: " + error.message });
  }
});

// 3. API: AI Copywriter
app.post("/api/gemini/copywriter", async (req, res) => {
  const details = req.body;
  if (!details) {
    res.status(400).json({ error: "Dữ liệu thiếu để sinh bài quảng cáo văn bản." });
    return;
  }

  const prompt = `Hãy đóng vai một chuyên gia viết Content Marketing Bất Động Sản điệu nghệ.
Viết 1 tiêu đề cuốn hút (giật tít xuất sắc vừa phải, uy tín) và 1 nội dung mô tả chi tiết bất động sản dựa trên đặc tả sau:
- Loại: ${details.category}
- Vị trí: ${details.address}, ${details.district}, ${details.province}
- Diện tích: ${details.area} m2
- Phòng ngủ: ${details.bedrooms || 'chưa ghi'}, Phòng khách/vệ sinh: ${details.bathrooms || 'chưa ghi'}
- Ưu điểm nổi bật khác: ${details.notes || 'yên tĩnh, thuận tiện đi lại, dân trí cao'}

Tiêu đề phải thật hấp dẫn, kích thích tỷ lệ click chuột nhưng trung thực.
Mô tả chi tiết phải bố cục chuyên nghiệp, có gạch đầu dòng rõ ràng về thông số, vị trí, tiện ích, pháp lý pháp lý, và kêu gọi hành động (Call to action) thu hút người mua hoặc thuê. Toàn bộ ngôn ngữ bằng Tiếng Việt.`;

  if (!ai) {
    // Demonstration fallback
    setTimeout(() => {
      res.json({
        title: `🔥 [SIÊU PHẨM] Bất Động Sản Cực Đẹp tại ${details.district} - ${details.area}m2 Khang Trang Đón Tết 2026`,
        description: `✨ ĐẶC ĐIỂM NỔI BẬT KHÔNG THỂ BỎ LỠ:
📍 Vị thế đắc địa: Tọa lạc tại khu vực dân cư văn minh, sầm uất thuộc ${details.address}, ${details.district}, ${details.province}.
📐 Thông số vàng: Diện tích sử dụng chuẩn chỉnh ${details.area}m2, thiết kế tối ưu công năng sử dụng (${details.bedrooms || 2} phòng ngủ, ${details.bathrooms || 2} WC).
🛡️ Pháp lý: Sổ hồng chính chủ, sang tên nhanh chóng trong ngày.
🎁 Thích hợp: Để ở định cư lâu dài, làm văn phòng đại diện hoặc đầu tư cho thuê giữ dòng tiền cực tốt cực an nhàn.

📞 LIÊN HỆ NGAY để nhận bảng báo giá và lịch hẹn đi xem thực tế sớm nhất!`
      });
    }, 1000);
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Tiêu đề tin đăng bất động sản cuốn hút" },
            description: { type: Type.STRING, description: "Nội dung quảng cáo bất động sản chi tiết và hấp dẫn" }
          },
          required: ["title", "description"]
        }
      }
    });

    const text = response.text;
    res.json(JSON.parse(text || "{}"));
  } catch (error: any) {
    console.error("Gemini copywriter key error:", error);
    res.status(500).json({ error: "Lỗi sinh bài viết quảng cáo: " + error.message });
  }
});

// 4. API: AI Chatbot / Messenger Broker Proxy
app.post("/api/gemini/chatbot", async (req, res) => {
  const { listingTitle, listingDetails, chatHistory, userMessage, brokerName } = req.body;

  const prompt = `Bạn đang giả lập vai môi giới bất động sản tên là [${brokerName || 'Nguyễn Thành Nam'}]. Bạn là một nhà tư vấn chuyên nghiệp, lịch thiệp, tận tâm tại Việt Nam.
Bạn đang trò chuyện với khách hàng đang quan tâm đến bất động sản: "${listingTitle}".
Thông tin chi tiết tài sản này:
${listingDetails}

Lịch sử đoạn chat hiện tại:
${chatHistory ? chatHistory.map((m: any) => `${m.senderName}: ${m.text}`).join('\n') : ''}

Khách hàng nhắn: "${userMessage}"

Hãy đưa ra câu trả lời ngắn gọn, thuyết phục, thông minh (dưới 150 từ), khuyến khích khách hàng kết bạn Zalo hoặc đi coi nhà thực tế. Xưng hô tế nhị, lịch thiệp bằng Tiếng Việt (gợi ý: xưng em/mình và gọi khách hàng là anh/chị tùy ngữ cảnh).`;

  if (!ai) {
    // Demonstration fallback responses
    setTimeout(() => {
      let reply = `Chào anh/chị ạ! Căn hộ "${listingTitle}" này thực sự rất đẹp và đang được nhiều khách hàng săn đón. Em có thể gửi thêm ảnh sổ đỏ cụ thể qua Zalo được không ạ? Anh/chị rảnh lúc nào để em sắp xếp xe đưa qua coi thực tế căn này nhé!`;
      if (userMessage.toLowerCase().includes('giá') || userMessage.toLowerCase().includes('bao nhiêu')) {
        reply = `Dạ căn này chủ nhà đang thiện chí rao bán mức giá rất tốt đó anh/chị. Em thấy giá thực tế cực kỳ đúng thị trường. Anh/chị có tiện add Zalo của em để em tư vấn thêm dòng tiền và khoản vay hỗ trợ từ ngân hàng không ạ?`;
      } else if (userMessage.toLowerCase().includes('pháp lý') || userMessage.toLowerCase().includes('sổ')) {
        reply = `Dạ anh/chị yên tâm tuyệt đối ạ, căn này đã có Sổ Hồng hoàn công đầy đủ, pháp lý sạch không tranh chấp và không thế chấp ngân hàng. Em có thể gửi bản chụp sổ đỏ sang cho mình thẩm định trước qua Zalo số điện thoại tư vấn của em nhé!`;
      }
      res.json({ reply });
    }, 1000);
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });
    res.json({ reply: response.text });
  } catch (error: any) {
    console.error("Gemini chatbot error:", error);
    res.status(500).json({ error: "Lỗi hệ thống Chatbot: " + error.message });
  }
});


// 5. AUTOMATED HOUR CRAWLER, DATA WAREHOUSE & FORECASTING ENGINE
interface ScrapeRecord {
  id: string;
  timestamp: string; // ISO String
  provinceId: string;
  provinceName: string;
  avgPrice: number; // Million VND / m2
  listingsCount: number; // Simulated listings parsed
  status: "success" | "warning";
  source: string; // Portals e.g. "Batdongsan.com.vn, ChoTot"
}

interface ArchiveBatch {
  batchId: string;
  archiveDate: string; // YYYY-MM-DD
  provinceId: string;
  provinceName: string;
  recordsCount: number;
  avgPriceInBatch: number;
  fileSizeEstimate: string;
  storagePath: string;
}

const PROVINCES_CONFIG = [
  { id: 'prov_hn', name: 'Hà Nội', base: 110 },
  { id: 'prov_hcm', name: 'TP. Hồ Chí Minh', base: 135 },
  { id: 'prov_dn', name: 'Đà Nẵng', base: 62 },
  { id: 'prov_hp', name: 'Hải Phòng', base: 48 },
  { id: 'prov_bd', name: 'Bình Dương', base: 36 },
  { id: 'prov_dnai', name: 'Đồng Nai', base: 32 },
  { id: 'prov_nt', name: 'Khánh Hòa (Nha Trang)', base: 52 },
  { id: 'prov_ct', name: 'Cần Thơ', base: 35 },
  { id: 'prov_hue', name: 'Thừa Thiên Huế', base: 30 },
  { id: 'prov_bt', name: 'Bình Thuận', base: 28 },
  { id: 'prov_qn', name: 'Quảng Ninh', base: 58 },
  { id: 'prov_ld', name: 'Lâm Đồng (Đà Lạt)', base: 45 },
  { id: 'prov_tb', name: 'Thanh Hóa', base: 24 },
  { id: 'prov_na', name: 'Nghệ An', base: 26 },
  { id: 'prov_vt', name: 'Bà Rịa - Vũng Tàu', base: 55 },
  { id: 'prov_pq', name: 'Kiên Giang (Phú Quốc)', base: 75 }
];

let activeScrapes: ScrapeRecord[] = [];
let warehouseArchives: ArchiveBatch[] = [];
let crawlLogs: string[] = [];

// Initialize 168 hours of pricing history (7 days) plus cold warehouse archives
const initDatabase = () => {
  const now = new Date();
  
  for (const prov of PROVINCES_CONFIG) {
    // A. Populate older logs already archived in data warehouse (Day-8 to Day-14)
    for (let d = 14; d >= 8; d--) {
      const archDate = new Date();
      archDate.setDate(archDate.getDate() - d);
      const dateStr = archDate.toISOString().split('T')[0];
      
      const seed = d * 2;
      const noise = Math.sin(seed * 0.5) * (prov.base * 0.05) + (Math.random() - 0.5) * (prov.base * 0.015);
      const avgPriceInBatch = parseFloat((prov.base + noise).toFixed(2));
      
      warehouseArchives.push({
        batchId: `BATCH-${prov.id.toUpperCase()}-${dateStr.replace(/-/g, '')}`,
        archiveDate: dateStr,
        provinceId: prov.id,
        provinceName: prov.name,
        recordsCount: 24,
        avgPriceInBatch,
        fileSizeEstimate: `${parseFloat((1.1 + Math.random() * 0.5).toFixed(2))} KB`,
        storagePath: `cold_storage/provinces/${prov.id}/archive_${dateStr.replace(/-/g, '_')}.bin`
      });
    }

    // B. Populate active hourly caches (168 records represent past 7 days)
    for (let h = 168; h >= 0; h--) {
      const tickTime = new Date();
      tickTime.setHours(tickTime.getHours() - h);
      
      const seed = h / 20;
      const noise = Math.sin(seed * 0.8) * (prov.base * 0.07) + Math.cos(seed * 1.5) * (prov.base * 0.03) + (Math.random() - 0.5) * (prov.base * 0.015);
      const avgPrice = parseFloat((prov.base + noise).toFixed(2));
      const listingsCount = Math.floor(120 + Math.sin(seed * 0.4) * 70 + Math.random() * 20);
      
      activeScrapes.push({
        id: `SCR-${prov.id}-${tickTime.getTime()}`,
        timestamp: tickTime.toISOString(),
        provinceId: prov.id,
        provinceName: prov.name,
        avgPrice,
        listingsCount,
        status: Math.random() > 0.96 ? "warning" : "success",
        source: "Batdongsan.com.vn, ChoTot, Alonhadat"
      });
    }
  }

  // Populate startup log trails
  crawlLogs.push(`[${new Date().toLocaleTimeString('vi-VN')}] 🖥️ KHỞI ĐỘNG HỆ THỐNG: Máy chủ cào dữ liệu tự động ValuEstate khởi chạy thành công.`);
  crawlLogs.push(`[${new Date().toLocaleTimeString('vi-VN')}] 💾 KHO DỮ LIỆU: Đã nạp thành công ${warehouseArchives.length} lô lưu trữ lịch sử dài hạn từ kho nén.`);
  crawlLogs.push(`[${new Date().toLocaleTimeString('vi-VN')}] ⚡ KHỞI TẠO BỘ ĐỆM: Tải thành công ${activeScrapes.length} bản ghi cập nhật giá theo giờ của 16 thành phố trong 7 ngày qua.`);
  crawlLogs.push(`[${new Date().toLocaleTimeString('vi-VN')}] 🔄 ĐĂNG KÝ TIẾN TRÌNH: Kích hoạt mô hình cào quét giá lặp mỗi 1 giờ.`);
};

initDatabase();

// Hourly scheduled scraping simulation in background
setInterval(() => {
  const now = new Date();
  
  // Scrape 4 random provinces
  const shuffled = [...PROVINCES_CONFIG].sort(() => 0.5 - Math.random());
  const selectedProvs = shuffled.slice(0, 4);
  
  selectedProvs.forEach(prov => {
    const latestForProv = activeScrapes.filter(s => s.provinceId === prov.id).sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
    const prevPrice = latestForProv ? latestForProv.avgPrice : prov.base;
    const change = (Math.random() - 0.5) * (prov.base * 0.012);
    const newPrice = parseFloat((prevPrice + change).toFixed(2));
    const listingsCount = Math.floor(95 + Math.random() * 110);
    
    const record: ScrapeRecord = {
      id: `SCR-${prov.id}-${now.getTime()}`,
      timestamp: now.toISOString(),
      provinceId: prov.id,
      provinceName: prov.name,
      avgPrice: newPrice,
      listingsCount,
      status: Math.random() > 0.98 ? "warning" : "success",
      source: "Batdongsan.com.vn, ChoTot, Alonhadat"
    };
    
    activeScrapes.push(record);
    crawlLogs.unshift(`[${now.toLocaleTimeString('vi-VN')}] 🟢 CÀO TIẾN TRÌNH: Dò quét hoàn tất tại ${prov.name}. Phân tích ${listingsCount} tin đăng mới. Đã chuẩn hóa giá: ${newPrice}Tr/m².`);
  });

  // Archive data older than 7 days (168 hours) to long-term database warehouse
  const limitTime = new Date();
  limitTime.setHours(limitTime.getHours() - 168);
  
  const recordsToArchive = activeScrapes.filter(s => new Date(s.timestamp).getTime() < limitTime.getTime());
  
  if (recordsToArchive.length > 0) {
    const grouped: Record<string, ScrapeRecord[]> = {};
    recordsToArchive.forEach(r => {
      const datePart = r.timestamp.split('T')[0];
      const key = `${r.provinceId}_${datePart}`;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(r);
    });
    
    Object.entries(grouped).forEach(([key, recs]) => {
      const [provinceId, dateStr] = key.split('_');
      const provName = recs[0].provinceName;
      const avgPriceInBatch = parseFloat((recs.reduce((sum, r) => sum + r.avgPrice, 0) / recs.length).toFixed(2));
      
      const batch: ArchiveBatch = {
        batchId: `BATCH-${provinceId.toUpperCase()}-${dateStr.replace(/-/g, '')}`,
        archiveDate: dateStr,
        provinceId,
        provinceName: provName,
        recordsCount: recs.length,
        avgPriceInBatch,
        fileSizeEstimate: `${parseFloat((1.1 + Math.random() * 0.4).toFixed(2))} KB`,
        storagePath: `cold_storage/provinces/${provinceId}/archive_${dateStr.replace(/-/g, '_')}.bin`
      };
      
      warehouseArchives.push(batch);
      crawlLogs.unshift(`[${now.toLocaleTimeString('vi-VN')}] 📦 CHUYỂN KHO: Đã giải phóng hoàn toàn ${recs.length} dữ liệu hết hạn của ${provName} ngày ${dateStr}. Nén & bàn giao vào Kho Lưu Trữ Lịch Sử dài hạn (#${batch.batchId}).`);
    });
    
    // Clean memory
    activeScrapes = activeScrapes.filter(s => new Date(s.timestamp).getTime() >= limitTime.getTime());
  }
}, 1000 * 60 * 60);

// Function to simulate fast forwarding time
function simulateFastForward(hoursCount: number) {
  let totalArchived = 0;
  
  for (let h = 0; h < hoursCount; h++) {
    const simulatedTickTime = new Date();
    // Simulate passing of hours
    simulatedTickTime.setHours(simulatedTickTime.getHours() - (hoursCount - h));
    const nowStr = simulatedTickTime.toLocaleTimeString('vi-VN');
    
    const shuffled = [...PROVINCES_CONFIG].sort(() => 0.5 - Math.random());
    const selectedProvs = shuffled.slice(0, 4); // simulate 4 cities
    
    selectedProvs.forEach(prov => {
      const latestForProv = activeScrapes.filter(s => s.provinceId === prov.id).sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
      const prevPrice = latestForProv ? latestForProv.avgPrice : prov.base;
      const change = (Math.random() - 0.5) * (prov.base * 0.015);
      const newPrice = parseFloat((prevPrice + change).toFixed(2));
      const listingsCount = Math.floor(100 + Math.random() * 140);
      
      activeScrapes.push({
        id: `SCR-${prov.id}-${simulatedTickTime.getTime()}`,
        timestamp: simulatedTickTime.toISOString(),
        provinceId: prov.id,
        provinceName: prov.name,
        avgPrice: newPrice,
        listingsCount,
        status: Math.random() > 0.98 ? "warning" : "success",
        source: "Batdongsan.com.vn, ChoTot, Alonhadat"
      });
    });
    
    // Check elements older than 7 days relative to our simulated Tick time
    const limitTime = new Date(simulatedTickTime.getTime());
    limitTime.setHours(limitTime.getHours() - 168);
    
    const recordsToArchive = activeScrapes.filter(s => new Date(s.timestamp).getTime() < limitTime.getTime());
    if (recordsToArchive.length > 0) {
      const grouped: Record<string, ScrapeRecord[]> = {};
      recordsToArchive.forEach(r => {
        const datePart = r.timestamp.split('T')[0];
        const key = `${r.provinceId}_${datePart}`;
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(r);
      });
      
      Object.entries(grouped).forEach(([key, recs]) => {
        const [provinceId, dateStr] = key.split('_');
        const provName = recs[0].provinceName;
        const avgPriceInBatch = parseFloat((recs.reduce((sum, r) => sum + r.avgPrice, 0) / recs.length).toFixed(2));
        
        const batch: ArchiveBatch = {
          batchId: `BATCH-${provinceId.toUpperCase()}-${dateStr.replace(/-/g, '')}-${Math.floor(100 + Math.random() * 900)}`,
          archiveDate: dateStr,
          provinceId,
          provinceName: provName,
          recordsCount: recs.length,
          avgPriceInBatch,
          fileSizeEstimate: `${parseFloat((1.0 + Math.random() * 0.5).toFixed(2))} KB`,
          storagePath: `cold_storage/provinces/${provinceId}/archive_${dateStr.replace(/-/g, '_')}.bin`
        };
        
        warehouseArchives.push(batch);
        totalArchived += recs.length;
        crawlLogs.unshift(`[HỆ THỐNG] 📦 CHUYỂN KHO: Đã giải nén & đóng tập ${recs.length} bản ghi giá quá hạn 7 ngày của ${provName} ngày ${dateStr}. Di chuyển vào Kho Dữ Liệu lâu dài (#${batch.batchId}).`);
      });
      
      activeScrapes = activeScrapes.filter(s => new Date(s.timestamp).getTime() >= limitTime.getTime());
    }
  }
  
  const finishTime = new Date();
  crawlLogs.unshift(`[${finishTime.toLocaleTimeString('vi-VN')}] 🕹️ MÔ PHỎNG HOÀN TẤT: Đã kích hoạt tua nhanh hành trình ${hoursCount} giờ thành công! Phân tích hàng vạn giao dịch, cập nhật giá theo giờ và chuyển kho lưu trữ.`);
  
  return { newRecords: hoursCount * 4, archivedCount: totalArchived };
}

// 5.1 API: Scraper Stats, Logs & Raw Data
app.get("/api/scraper/status", (req, res) => {
  res.json({
    activeCount: activeScrapes.length,
    archiveCount: warehouseArchives.length,
    logs: crawlLogs.slice(0, 100),
    provinces: PROVINCES_CONFIG,
    activeScrapes: activeScrapes,
    warehouseArchives: warehouseArchives.slice(-150) // last 150 batches
  });
});

// 5.2 API: Fast forward Time Simulate
app.post("/api/scraper/fastforward", (req, res) => {
  const { hours } = req.body;
  const hoursToSim = parseInt(hours) || 24;
  const metrics = simulateFastForward(hoursToSim);
  res.json({
    success: true,
    simulatedHours: hoursToSim,
    activeCount: activeScrapes.length,
    archiveCount: warehouseArchives.length,
    ...metrics
  });
});

// 5.3 API: Price Trend AI Forecasting
app.post("/api/scraper/forecast", async (req, res) => {
  const { provinceId } = req.body;
  const prov = PROVINCES_CONFIG.find(p => p.id === provinceId);
  
  if (!prov) {
    res.status(404).json({ error: "Thành phố không tồn tại trong phân hệ." });
    return;
  }

  // Get last 48 hours trend
  const provRecent = activeScrapes
    .filter(s => s.provinceId === provinceId)
    .sort((a,b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
    .slice(-48);
    
  const trendSamplesStr = provRecent.map(r => `${r.timestamp.split('T')[1].substring(0,5)}: ${r.avgPrice}Tr/m²`).join(', ');
  const currentAvgPrice = parseFloat((provRecent.reduce((sum, r) => sum + r.avgPrice, 0) / (provRecent.length || 1)).toFixed(2));

  const prompt = `Bạn là một nhà phân tích tài chính bất động sản tài dạn kinh nghiệm tại Việt Nam.
Hãy đưa ra một dự đoán xu hướng giá chính xác bằng TIẾNG VIỆT dưới định dạng JSON cho thành phố: "${prov.name}" (ID: ${provinceId}).
Mẫu dữ liệu thực tế thu thập theo giờ gần đây đại diện cho chu kỳ dao động (Triệu VNĐ/m²): [${trendSamplesStr}].
Đóng vai trò Chuyên gia phân tích, hãy trích xuất báo cáo dự báo có đầy đủ cấu trúc sau:
1. Dự đoán trung bình và dải biến thiên tối thiểu/tối đa m² trong 4 quý tới: Q3 2026, Q4 2026, Q1 2027, Q2 2027.
2. Mô tả bức tranh tổng thể xu hướng chung.
3. Top 3 động lực tăng trưởng vĩ mô (Hạ tầng, FDI, Chính sách, v.v.).
4. Top 2 rủi ro quan trọng nhà đầu tư phải tính đến.
5. Lời khuyên định hướng đầu tư hành động thông thái tối ưu.`;

  if (!ai) {
    // Demonstration high-end mathematical backup
    const basePrice = currentAvgPrice || prov.base;
    const forecasts = [
      { quarter: "Q3 2026", predictedPrice: parseFloat((basePrice * 1.015).toFixed(1)), lowerBound: parseFloat((basePrice * 0.995).toFixed(1)), upperBound: parseFloat((basePrice * 1.03).toFixed(1)) },
      { quarter: "Q4 2026", predictedPrice: parseFloat((basePrice * 1.035).toFixed(1)), lowerBound: parseFloat((basePrice * 1.01).toFixed(1)), upperBound: parseFloat((basePrice * 1.058).toFixed(1)) },
      { quarter: "Q1 2027", predictedPrice: parseFloat((basePrice * 1.05).toFixed(1)), lowerBound: parseFloat((basePrice * 1.025).toFixed(1)), upperBound: parseFloat((basePrice * 1.078).toFixed(1)) },
      { quarter: "Q2 2027", predictedPrice: parseFloat((basePrice * 1.076).toFixed(1)), lowerBound: parseFloat((basePrice * 1.04).toFixed(1)), upperBound: parseFloat((basePrice * 1.115).toFixed(1)) },
    ];
    
    setTimeout(() => {
      res.json({
        provinceName: prov.name,
        currentAvgPrice: basePrice,
        forecasts,
        overallTrend: `Xu hướng tăng trưởng bền vững ổn định (+${parseFloat(((forecasts[3].predictedPrice - basePrice)*100/basePrice).toFixed(1))}% trong 1 năm tới), tập trung chính vào phân khúc thổ cư và đầu tư hạ tầng thông minh.`,
        macroDrivers: [
          { title: "Mở rộng vành đai & Cải tạo hạ tầng xã hội", description: "Các tuyến huyết mạch kết nối đô thị đang đẩy nhanh tiến độ khởi công giúp nâng cao mức định giá đất nền sát lõi nội khu." },
          { title: "Làn sóng FDI công nghệ sản xuất thông minh", description: "Mô hình khu công nghiệp xanh bứt phá kéo theo sự đổ bộ số đông nhân sự chất lượng cao thuê mướn căn hộ cao tầng." },
          { title: "Thực thi Luật Đất Đai sửa đổi có lợi", description: "Kỳ vọng thủ tục pháp lý dự án mới trở nên minh bạch và dễ dàng phê duyệt hơn, phục hồi lòng tin nhà đầu tư." }
        ],
        risks: [
          { title: "Lãi suất thả nổi phát sinh biến động nhẹ", description: "Các gói vay đầu cơ có thể đối mặt rủi ro chi phí vốn dâng rộng khi biên độ thả nổi ngân hàng nhích tăng." },
          { title: "Nghẽn thanh khoản cục bộ ở bất động sản nghỉ dưỡng", description: "Sự phục hồi không đồng đều giữa các nhóm ngành, đặc biệt phân khúc ven biển cần nhiều thời gian phục hồi." }
        ],
        investmentAdvice: "Chiến lược gợi ý: Canh điểm rơi cung cầu giảm nhiệt trong Quý 3 năm 2026 để thu gom các bất động sản riêng lẻ pháp lý sạch. Tránh các dự án treo thiếu giấy tờ và hạn chế sử dụng đòn bẩy quá 40% giá trị tài sản trong thời gian thị trường tái định hình cấu trúc."
      });
    }, 1000);
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            provinceName: { type: Type.STRING },
            currentAvgPrice: { type: Type.NUMBER },
            forecasts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  quarter: { type: Type.STRING },
                  predictedPrice: { type: Type.NUMBER },
                  lowerBound: { type: Type.NUMBER },
                  upperBound: { type: Type.NUMBER }
                },
                required: ["quarter", "predictedPrice", "lowerBound", "upperBound"]
              }
            },
            overallTrend: { type: Type.STRING },
            macroDrivers: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["title", "description"]
              }
            },
            risks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["title", "description"]
              }
            },
            investmentAdvice: { type: Type.STRING }
          },
          required: [
            "provinceName",
            "currentAvgPrice",
            "forecasts",
            "overallTrend",
            "macroDrivers",
            "risks",
            "investmentAdvice"
          ]
        }
      }
    });

    const text = response.text;
    res.json(JSON.parse(text || "{}"));
  } catch (error: any) {
    console.error("AI Forecasting Gemini Error:", error);
    res.status(500).json({ error: "Lỗi thẩm định dự báo AI: " + error.message });
  }
});



// Serve static assets or use Vite middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server middleware loaded.");
  } else {
    // serve built static client in production
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
