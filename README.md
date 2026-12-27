# Y Học Song Hành — Học Viện Dạy YHCT & YHHĐ Tích Hợp

Ứng dụng giảng dạy, tra cứu học liệu và luyện tập lâm sàng kết nối tinh hoa **Y học cổ truyền (YHCT)** với chuẩn mực thực chứng của **Y học hiện đại (YHHĐ)**.

## Kho học liệu tích hợp sẵn

- **Thầy Minh Y — AI Giảng Sư Đông – Tây Y** (mô hình đối thoại trực tiếp từ *PhatphapKhaitam*):
  - **Nói chuyện trực tiếp hai chiều (Gemini Live WebSocket · giọng nam `Charon`)**: truyền âm thanh micro 16kHz PCM liên tục (rảnh tay, `AudioWorklet` + fallback `ScriptProcessorNode`), phát giọng nam trầm neural 24kHz PCM, **tự động ngắt lời thích ứng (adaptive barge-in)**, phụ đề thời gian thực, `sessionResumption` / `goAway` tự nối lại, và gọi công cụ **`search_medical_library`** tra cứu trực tiếp toàn bộ thư viện khi đang giảng.
  - **Hai chế độ xác thực tự động**: khi deploy lên **Vercel**, endpoint `api/ai/live-token.ts` tự cấp ephemeral token từ biến môi trường `GEMINI_API_KEY`; khi chạy trong **APK Android offline / static HTML**, người học chỉ cần dán khóa Gemini API cá nhân (`localStorage`) là kết nối trực tiếp Gemini Live!
  - **Chế độ AI Nội Tại offline (mặc định, miễn phí, không cần API Key)**: truy xuất tức thì toàn bộ 20 chuyên khảo, 32 vị thuốc, 20 bài thuốc, 37 huyệt đạo, tương tác thuốc & phác đồ Bộ Y tế kèm TTS/STT (cầu nối **Android TextToSpeech** + VAD ngắt lời trên APK).
- **Thư viện 20 chuyên khảo đầy đủ**:
  - *YHCT & Kinh điển (12 bài)*: Âm Dương & Ngũ Hành, Tạng Tượng – Khí Huyết – Nguyên nhân gây bệnh, Tứ chẩn & Bát cương, Dược lý cổ truyền & kỹ thuật sắc thuốc, Tinh hoa Tuệ Tĩnh & Hải Thượng Lãn Ông, Lục kinh (*Thương hàn*) & Vệ–Khí–Dinh–Huyết (*Ôn bệnh*), Kinh lạc & An toàn châm cứu, **Chẩn đoán phân biệt Chứng trạng & Chứng hậu (*Nguyễn Thiên Quyến*)**, **Bình Hành Châm (*Vương Văn Viễn*) & Thập Chỉ Đạo (*Hoàng Duy Tân*)**, **Ngoại khoa YHCT (*ĐH Y Hà Nội & HV YDCT VN*)**, **Ứng dụng Kinh Dịch trong YHCT & Biển Thước Nạn Kinh**, **Định hướng học *Trung Y Học Khải Luận*, *Đông Y Toàn Tập* (*Nguyễn Trung Hòa*) & *Tuệ Tĩnh Toàn Tập***.
  - *YHHĐ & Tích hợp (8 bài)*: Sinh lý nền tảng (*Guyton & Hall*), Tiếp cận lâm sàng OPQRST/SOAP/Sinh hiệu (*Bates*), Đọc Xét nghiệm – ECG – X-quang ngực ABCDE, Dược lý ADME & an toàn kê đơn (*Goodman & Gilman*), Cấp cứu ABCDE – CPR & 8 dấu hiệu cờ đỏ, Y học thực chứng (EBM), Nguyên lý kết hợp Đông – Tây y an toàn, **Kết nối *Bệnh học & Điều trị Đông Y* – *Cẩm nang Chẩn trị Đông y* – *Lâm sàng Nội khoa Y6***.
  - Hỗ trợ mục lục dính, chỉnh cỡ chữ, lưu bài đọc, ghi chú tự lưu (`localStorage`), xuất Markdown / In PDF và **thêm/nhập tài liệu riêng** (`.md`, `.txt`, `.json`).
- **Học viện YHCT**: 32 vị thuốc (có bộ lọc riêng Nam dược Việt Nam & ghi chú dược lý Tây y), 20 bài thuốc cổ phương (*Quân–Thần–Tá–Sứ*), 37 huyệt đạo mã WHO, hướng dẫn Thiệt chẩn / 12 mạch lâm sàng, bảng đại kỵ *Thập bát phản – Thập cửu úy*.
- **Phòng học YHHĐ**: 10 chuyên khảo bệnh học nội khoa chuẩn hướng dẫn Bộ Y tế & quốc tế (VSH/VNHA 2024, QĐ 5481/QĐ-BYT, GINA/GOLD, KDIGO 2024, Dengue BYT...), 14 chỉ số xét nghiệm chuẩn, 10 nhóm thuốc trụ cột và phác đồ xử trí phản vệ **Thông tư 51/2017/TT-BYT**.
- **Kết hợp Đông – Tây y**: Ma trận song chẩn 10 bệnh lý thường gặp tại Việt Nam, bộ tra cứu 16 tương tác *Thảo dược × Thuốc Tây y*, danh mục **30 y thư – giáo trình kinh điển** (có bộ lọc **20 đầu sách từ tủ sách *Y Học* của bạn**).
- **Học cụ tương tác**: Sơ đồ Ngũ Hành SVG, Đồng hồ Tý Ngọ Lưu Chú 12 canh giờ theo giờ thực, Bàn tính lâm sàng (BMI châu Á *IDI & WPRO*, eGFR **CKD-EPI 2021**, quy đổi Glucose & HbA1c → eAG), 32 Flashcards (SM-2), 16 câu trắc nghiệm & ca lâm sàng.
- **Mô hình người 3D & Đại Từ Điển Y Học (tích hợp từ *Ydaotoanthu*)**:
  - **Mô hình cơ thể người 3D tương tác** (`three` + GLB độ phân giải cao: `human-learning.glb`, `skeleton.glb` 242 xương, `viscera-organs.glb` 14 tạng phủ, `meridian-surface-data.json`): 20 kinh mạch, dòng khí động, kim châm 3D & thước đồng thân thốn.
  - **421 huyệt lâm sàng WHO**, **Đổng Thị Kỳ Huyệt** (kèm phương huyệt, kỳ huyệt WHO, cổ phương mãng châm), **Châm Cứu Giáp Ất Kinh** (349 huyệt cổ & bảng cấm kỵ châm/cứu).
  - **300+ vị thuốc Dược điển Bensky (3rd Ed.)**, **16 hội chứng biện chứng YHCT**, **24 bệnh học sinh lý Guyton & Dinh dưỡng**, **255 hoạt chất thuốc Tây y (Nhóm A–J)**, **4 hồ sơ bệnh án mẫu đầy đủ Tứ chẩn**, **bộ kiểm tra tương tác Đông – Tây y & Thai kỳ tự động** và **kho 81 sách y học**!
- **Tìm kiếm toàn văn (`Ctrl+K`)**, chế độ giấy sáng / đọc tối và giao diện responsive (desktop + mobile).

## Chạy cục bộ

```bash
npm install
npm run dev
```

Build bản production:

```bash
npm run build
npm run preview
```

> **Lưu ý học thuật:** Nội dung trong ứng dụng chỉ phục vụ mục đích học tập, giảng dạy và tra cứu học thuật — không thay thế chẩn đoán hay kê đơn trực tiếp của bác sĩ. Khi có tình huống cấp cứu, hãy gọi **115** ngay lập tức.
