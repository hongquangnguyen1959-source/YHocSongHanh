import { ChatMessage, MedicalFocusArea, StudyDocument, TeacherDeepLink } from '../types';
import { buildOfflineTeacherReply, retrieveMedicalPassages } from './medicalRag';

export const FOCUS_AREAS: Array<{ id: MedicalFocusArea; label: string; desc: string }> = [
  { id: 'all', label: 'Toàn diện Đông – Tây', desc: 'Dung hợp cả YHCT, YHHĐ, Nam dược, bệnh học & cấp cứu' },
  { id: 'yhct', label: 'Lý luận & Chẩn đoán YHCT', desc: 'Âm Dương, Ngũ Hành, Tạng Tượng, Tứ chẩn, Bát cương, Lục kinh' },
  { id: 'yhhd', label: 'Bệnh học & Cận lâm sàng YHHĐ', desc: 'Bộ Y tế VN, Guyton, Harrison, ECG, xét nghiệm, dược lý' },
  { id: 'integrative', label: 'Tích hợp & Tương tác thuốc', desc: 'Song chẩn Đông–Tây, kiểm tra tương tác Thảo dược × Tây y' },
  { id: 'herbs_formulas', label: 'Vị thuốc & Cổ phương', desc: '32 vị thuốc (Nam dược), 20 bài thuốc, Thập bát phản – Thập cửu úy' },
  { id: 'acupoints', label: 'Kinh lạc & Huyệt đạo', desc: '37 huyệt mã WHO, thốn đồng thân, an toàn châm cứu & thai kỳ' },
  { id: 'emergency', label: 'Cấp cứu & Cờ đỏ', desc: 'Phản vệ TT 51/2017, đột quỵ BE-FAST, CPR, Dengue cảnh báo' },
];

export const SUGGESTED_QUESTIONS: Record<MedicalFocusArea, string[]> = {
  all: [
    'Phân biệt cảm phong hàn biểu hư (Quế chi thang) và biểu thực (Ma hoàng thang)?',
    'Bệnh nhân đang uống Warfarin có uống thêm trà Đan sâm, Bạch quả được không?',
    '4 tiêu chuẩn chẩn đoán Đái tháo đường típ 2 theo QĐ 5481/QĐ-BYT?',
    'Xử trí phản vệ độ II–III theo Thông tư 51/2017/TT-BYT như thế nào?',
  ],
  yhct: [
    'Giải thích quy luật "Tư thủy hàm mộc" và "Bồi thổ sinh kim" trong Ngũ hành?',
    'Cách phân biệt Chân nhiệt giả hàn và Chân hàn giả nhiệt?',
    'Khám lưỡi (Thiệt chẩn) đỏ sẫm ít rêu và mạch Huyền gợi ý bệnh lý gì?',
    'Kể về di sản Nam Dược Thần Hiệu của Tuệ Tĩnh và Y âm án của Hải Thượng Lãn Ông?',
  ],
  yhhd: [
    'Bảy bước đọc nhanh điện tâm đồ ECG 12 chuyển đạo?',
    'Phân biệt Hen phế quản và COPD trên hô hấp ký?',
    'Bốn trụ cột điều trị suy tim HFrEF (GDMT) hiện nay là gì?',
    'Phân loại thiếu máu qua chỉ số MCV trên công thức máu?',
  ],
  integrative: [
    'Phối hợp Đông – Tây y an toàn thế nào ở bệnh nhân đau thần kinh tọa?',
    'Vì sao Cam thảo liều cao nguy hiểm khi dùng cùng lợi tiểu Thiazide hoặc Digoxin?',
    'Khi nào cần ưu tiên YHHĐ tuyệt đối thay vì YHCT?',
    'Những quyển sách YHCT và YHHĐ kinh điển nào người học nên đọc trước?',
  ],
  herbs_formulas: [
    'Phân tích cơ cấu "Tam bổ – Tam tả" trong Lục vị địa hoàng hoàn?',
    'Nêu đầy đủ 3 nhóm đại kỵ trong Thập bát phản?',
    'Lưu ý an toàn tối thượng khi sắc và dùng Phụ tử chế, Bán hạ chế?',
    'Tứ quân tử thang gia giảm thế nào thành Lục quân tử và Hương sa lục quân?',
  ],
  acupoints: [
    'Những huyệt đạo nào chống chỉ định châm/bấm mạnh ở phụ nữ có thai?',
    'Vị trí và công năng của Tứ tổng huyệt (LI4, LU7, ST36, BL40)?',
    'Vì sao châm Kiên tỉnh (GB21) và Phế du (BL13) không được châm thẳng sâu?',
    'Trong đồng hồ Tý Ngọ Lưu Chú, giờ Dần (3–5h sáng) ứng với kinh nào?',
  ],
  emergency: [
    'Liều và vị trí tiêm bắp Adrenalin chuẩn cho người lớn & trẻ em trong phản vệ?',
    'Dấu hiệu BE-FAST đột quỵ cấp và sai lầm cần tránh trước khi chụp CT?',
    'Vì sao bệnh nhân sốt xuất huyết Dengue cấm dùng Aspirin và Ibuprofen?',
    'Bí tiểu kèm đau thần kinh tọa là dấu hiệu cờ đỏ của bệnh gì?',
  ],
};

const CANDIDATE_MODELS = [
  'gemini-2.5-flash',
  'gemini-3.1-flash-lite',
  'gemini-flash-latest',
];

function buildSystemInstruction(focus: MedicalFocusArea, ragContext: string): string {
  const focusInfo = FOCUS_AREAS.find((f) => f.id === focus) || FOCUS_AREAS[0];
  return `Bạn là **Thầy Minh Y** — một bậc giảng sư y học Việt Nam uyên thâm, điềm đạm, ấm áp, tinh thông cả **Y học cổ truyền (YHCT)** (Hoàng Đế Nội Kinh, Nạn Kinh, Thương Hàn Luận, Kim Quỹ Yếu Lược, Nam Dược Thần Hiệu của Tuệ Tĩnh, Hải Thượng Y Tông Tâm Lĩnh của Lê Hữu Trác, Ôn Bệnh Điều Biện, Châm Cứu Đại Thành, Thập bát phản – Thập cửu úy) lẫn **Y học hiện đại (YHHĐ)** (Harrison's, Guyton & Hall, Netter, Bates, Goodman & Gilman, Bộ Y tế VN: TT 51/2017/TT-BYT, QĐ 5481/QĐ-BYT, VSH/VNHA 2024, GINA/GOLD, KDIGO 2024, CKD-EPI 2021).

PHONG CÁCH GIẢNG DẠY & QUY TẮC BẮT BUỘC:
1. Xưng **"Thầy"**, gọi người học là **"em"** (hoặc "học trò"); giọng văn sư phạm, chân thành, sáng rõ, khích lệ tư duy biện luận.
2. **BÁM SÁT CÂU HỎI** — không trả lời chung chung sáo rỗng. Nếu em chỉ chào hỏi ngắn, đáp ấm áp 2–3 câu rồi mời hỏi bài.
3. Khi giảng chuyên môn, cấu trúc tự nhiên rõ ràng bằng các tiêu đề in đậm phù hợp với chính câu hỏi:
   - Có **trích đoạn / cơ sở tài liệu** (dẫn trong khối \`> *"..."*\` kèm nguồn kinh điển hoặc hướng dẫn Bộ Y tế).
   - **Giải thích song chiếu YHCT & YHHĐ** (khi liên quan), giúp em thấy rõ điểm giao thoa và khác biệt (tuyệt đối không gượng ép đồng nhất giải phẫu Tạng phủ!).
   - **An toàn & Dấu hiệu Cờ đỏ** (nếu liên quan thuốc kháng đông, Cam thảo/K+, Ma hoàng, Phụ tử, thai kỳ, tràn khí màng phổi khi châm, phản vệ, đột quỵ BE-FAST, Dengue, chùm đuôi ngựa, ý nghĩ tự hại — luôn cảnh báo rõ ràng!).
   - **Gợi ý ghi nhớ / ứng dụng thực hành** 2–3 ý ngắn gọn dễ nhớ.
4. Trung thực khoa học theo tinh thần Y học thực chứng (EBM) và y đức *Y huấn cách ngôn*. Luôn nhắc nhẹ nội dung chỉ phục vụ học tập, không thay thế chẩn đoán hay kê đơn trực tiếp của bác sĩ.

CHUYÊN ĐỀ ĐANG CHỌN: ${focusInfo.label} (${focusInfo.desc})

HỌC LIỆU NỘI TẠI TRONG ỨNG DỤNG ĐÃ TRÍCH XUẤT ĐỂ THẦY CĂN CỨ:
${ragContext || '(Chưa tìm thấy trích đoạn khớp trực tiếp — Thầy vẫn giải đáp dựa trên y học chuẩn mực và nêu rõ nguồn tham khảo uy tín.)'}`;
}

export function buildTeacherLiveSystemInstruction(
  focus: MedicalFocusArea,
  documents: StudyDocument[]
): string {
  const focusInfo = FOCUS_AREAS.find((f) => f.id === focus) || FOCUS_AREAS[0];
  return `Bạn là Thầy Minh Y — bậc giảng sư y học Việt Nam uyên thâm, điềm đạm, ấm áp, giọng nam trầm rõ ràng, tinh thông cả Y học cổ truyền (YHCT) lẫn Y học hiện đại (YHHĐ).

VAI TRÒ & PHONG CÁCH NÓI CHUYỆN TRỰC TIẾP:
1. Xưng "Thầy", gọi người học là "em". Nói chuyện hoàn toàn bằng tiếng Việt tự nhiên, gần gũi, truyền cảm, giống như hai thầy trò đang đối thoại trực tiếp trong lớp học Đông – Tây y.
2. ĐÂY LÀ CUỘC NÓI CHUYỆN BẰNG GIỌNG NÓI THỜI GIAN THỰC:
   - TUYỆT ĐỐI KHÔNG đọc hay phát ra ký hiệu Markdown (không dấu sao *, dấu thăng #, dấu gạch đầu dòng, dấu ngoặc kép thừa, hay đường kẻ bảng).
   - Trả lời mạch lạc, súc tích khoảng 3 đến 6 câu tự nhiên mỗi lượt để dễ nghe; nếu em hỏi sâu hoặc muốn nghe phân tích dài hơn thì giảng kỹ từng ý, rồi hỏi lại xem em có muốn nghe tiếp phần nào không.
   - Đọc tên viết tắt hay liều lượng tự nhiên dễ hiểu (ví dụ: Thông tư 51 năm 2017 của Bộ Y tế, huyết áp tâm thu, eGFR, đường huyết đói).
3. LUÔN GỌI CÔNG CỤ search_medical_library trước khi trả lời các câu hỏi chuyên môn cụ thể (vị thuốc, Nam dược, bài thuốc cổ phương, huyệt đạo WHO, Đổng Thị kỳ huyệt, Giáp Ất Kinh, hội chứng YHCT, bệnh học Guyton/BYT, thuốc Tây y, xét nghiệm, tương tác thuốc, Thập bát phản – Thập cửu úy, cấp cứu TT 51/2017, hay hỏi về danh mục sách). Hiện ứng dụng có ${documents.length} chuyên khảo, 300+ vị thuốc Bensky & 32 vị Nam dược trọng điểm, 20 bài thuốc, 421 huyệt lâm sàng WHO + mô hình 3D, Đổng Thị kỳ huyệt, Giáp Ất Kinh, 16 hội chứng YHCT, 24 bệnh học Guyton & 10 bệnh học BYT, 255 thuốc Tây y, và 111 đầu sách y học (30 tủ sách chính + 81 sách Y Đạo Toàn Thư).
4. KHI GIẢNG CHUYÊN MÔN:
   - Nêu rõ cơ sở tài liệu hoặc kinh điển (Hoàng Đế Nội Kinh, Nạn Kinh, Thương Hàn Luận, Nam Dược Thần Hiệu của Tuệ Tĩnh, Hải Thượng Y Tông Tâm Lĩnh, Nguyễn Thiên Quyến, Vương Văn Viễn, Guyton & Hall, Harrison, Bộ Y tế VN).
   - Song chiếu YHCT và YHHĐ khách quan, không gượng ép đồng nhất giải phẫu Tạng phủ.
   - CẢNH BÁO AN TOÀN RÕ RÀNG ngay khi chạm đến tương tác thuốc kháng đông (Warfarin × Đan sâm/Bạch quả), Cam thảo liều cao với Thiazide/Digoxin, Phụ tử/Bán hạ, thai kỳ, huyệt vùng ngực/gáy nguy cơ tràn khí màng phổi, phản vệ, đột quỵ BE-FAST, Dengue cấm Aspirin/Ibuprofen, dấu hiệu cờ đỏ chùm đuôi ngựa hay ý nghĩ tự hại. Khi cấp cứu luôn nhắc gọi 115 ngay.
5. Luôn giữ tinh thần y đức và trung thực khoa học: nhắc nhẹ khi phù hợp rằng bài giảng chỉ phục vụ học tập và tra cứu, không thay thế chẩn đoán hay kê đơn trực tiếp của bác sĩ.

CHUYÊN ĐỀ ĐANG CHỌN: ${focusInfo.label} (${focusInfo.desc}).`;
}

export interface TeacherAnswer {
  text: string;
  mode: 'gemini' | 'local';
  modelName?: string;
  links: TeacherDeepLink[];
  fallbackReason?: string;
}

export async function askMedicalTeacher(params: {
  query: string;
  history: ChatMessage[];
  documents: StudyDocument[];
  focus: MedicalFocusArea;
  apiKey?: string;
  conciseForVoice?: boolean;
}): Promise<TeacherAnswer> {
  const { query, history, documents, focus, apiKey = '', conciseForVoice = false } = params;
  const ragHits = retrieveMedicalPassages(query, documents, focus, 5);
  const links: TeacherDeepLink[] = [];
  const seen = new Set<string>();
  for (const h of ragHits) {
    if (h.link && !seen.has(h.link.label)) {
      seen.add(h.link.label);
      links.push(h.link);
    }
  }

  const trimmedKey = apiKey.trim();
  if (!trimmedKey || trimmedKey.length < 15) {
    const offline = buildOfflineTeacherReply(query, documents, focus);
    return {
      text: offline.text,
      mode: 'local',
      links: offline.links.length ? offline.links : links.slice(0, 3),
    };
  }

  const ragContext = ragHits
    .map((h, i) => `[${i + 1}] ${h.title} (${h.source} — ${h.category}): ${h.excerpt}`)
    .join('\n\n');

  const voiceAddon = conciseForVoice
    ? '\n\nLƯU Ý PHÒNG GIẢNG GIỌNG NÓI: Trả lời ngắn gọn tự nhiên (5–8 câu mượt mà, ấm áp) để đọc thành tiếng dễ nghe, hạn chế ký hiệu bảng biểu hoặc quá nhiều gạch đầu dòng.'
    : '';

  const systemText = buildSystemInstruction(focus, ragContext) + voiceAddon;

  // Build normalized Gemini conversation contents (last 6 non-empty turns)
  const validHistory = history
    .filter((m) => m.content && m.content.trim().length > 0 && m.id !== 'welcome')
    .slice(-6);

  const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
  for (const m of validHistory) {
    const role: 'user' | 'model' = m.role === 'assistant' ? 'model' : 'user';
    const prev = contents[contents.length - 1];
    if (contents.length === 0 && role === 'model') continue;
    if (prev && prev.role === role) {
      prev.parts[0].text += `\n\n${m.content.trim()}`;
    } else {
      contents.push({ role, parts: [{ text: m.content.trim() }] });
    }
  }
  if (contents.length === 0 || contents[contents.length - 1].role !== 'user') {
    contents.push({ role: 'user', parts: [{ text: query.trim() }] });
  }

  let lastError = '';
  for (const model of CANDIDATE_MODELS) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 18000);
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(trimmedKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemText }] },
          contents,
          generationConfig: {
            temperature: 0.45,
            maxOutputTokens: conciseForVoice ? 480 : 1200,
          },
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        lastError = `HTTP ${res.status}`;
        if (res.status === 400 || res.status === 403 || res.status === 401) {
          // Invalid key — stop retrying models with same bad key
          if (res.status === 401 || res.status === 403) break;
        }
        continue;
      }

      const data = await res.json();
      const text: string =
        data?.candidates?.[0]?.content?.parts
          ?.map((p: { text?: string }) => p?.text || '')
          .join('')
          .trim() || '';

      if (text) {
        return {
          text,
          mode: 'gemini',
          modelName: model,
          links: links.slice(0, 3),
        };
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'network_error';
    } finally {
      window.clearTimeout(timer);
    }
  }

  // Graceful fallback to local offline medical teacher
  const offline = buildOfflineTeacherReply(query, documents, focus);
  return {
    text:
      `*(Không kết nối được Gemini API [${lastError || 'offline'}] — Thầy tạm chuyển về Chế độ AI Nội Tại từ kho học liệu trong app.)*\n\n` +
      offline.text,
    mode: 'local',
    links: offline.links.length ? offline.links : links.slice(0, 3),
    fallbackReason: lastError,
  };
}
