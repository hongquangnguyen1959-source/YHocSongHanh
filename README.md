# Y Học Song Hành — Học Viện Dạy YHCT & YHHĐ Tích Hợp

Ứng dụng giảng dạy, tra cứu học liệu và luyện tập lâm sàng kết nối tinh hoa **Y học cổ truyền (YHCT)** với chuẩn mực thực chứng của **Y học hiện đại (YHHĐ)**.

## Kho học liệu tích hợp sẵn

- **Thầy Minh Y — AI Giảng Sư Đông – Tây Y** (thiết kế theo mô hình mentor của *PhatphapKhaitam*):
  - Mặc định chạy **Chế độ AI Nội Tại (100% offline, miễn phí, không cần API Key)** truy xuất trực tiếp toàn bộ thư viện YHCT, YHHĐ, Nam dược, bài thuốc, huyệt đạo, tương tác thuốc & phác đồ Bộ Y tế.
  - Tùy chọn gắn **Google Gemini API Key** riêng (chỉ lưu cục bộ trong `localStorage`) để giảng giải chuyên sâu mọi tình huống lâm sàng.
  - **Phòng Giảng Trực Tiếp (Voice Sanctuary)**: chân dung thở nhịp nhàng, vòng sóng âm, hỏi bằng micro tiếng Việt (`vi-VN`), đọc thành tiếng TTS (cầu nối gốc **Android TextToSpeech** trên APK!).
- **Thư viện 20 chuyên khảo đầy đủ**:
  - *YHCT & Kinh điển (12 bài)*: Âm Dương & Ngũ Hành, Tạng Tượng – Khí Huyết – Nguyên nhân gây bệnh, Tứ chẩn & Bát cương, Dược lý cổ truyền & kỹ thuật sắc thuốc, Tinh hoa Tuệ Tĩnh & Hải Thượng Lãn Ông, Lục kinh (*Thương hàn*) & Vệ–Khí–Dinh–Huyết (*Ôn bệnh*), Kinh lạc & An toàn châm cứu, **Chẩn đoán phân biệt Chứng trạng & Chứng hậu (*Nguyễn Thiên Quyến*)**, **Bình Hành Châm (*Vương Văn Viễn*) & Thập Chỉ Đạo (*Hoàng Duy Tân*)**, **Ngoại khoa YHCT (*ĐH Y Hà Nội & HV YDCT VN*)**, **Ứng dụng Kinh Dịch trong YHCT & Biển Thước Nạn Kinh**, **Định hướng học *Trung Y Học Khải Luận*, *Đông Y Toàn Tập* (*Nguyễn Trung Hòa*) & *Tuệ Tĩnh Toàn Tập***.
  - *YHHĐ & Tích hợp (8 bài)*: Sinh lý nền tảng (*Guyton & Hall*), Tiếp cận lâm sàng OPQRST/SOAP/Sinh hiệu (*Bates*), Đọc Xét nghiệm – ECG – X-quang ngực ABCDE, Dược lý ADME & an toàn kê đơn (*Goodman & Gilman*), Cấp cứu ABCDE – CPR & 8 dấu hiệu cờ đỏ, Y học thực chứng (EBM), Nguyên lý kết hợp Đông – Tây y an toàn, **Kết nối *Bệnh học & Điều trị Đông Y* – *Cẩm nang Chẩn trị Đông y* – *Lâm sàng Nội khoa Y6***.
  - Hỗ trợ mục lục dính, chỉnh cỡ chữ, lưu bài đọc, ghi chú tự lưu (`localStorage`), xuất Markdown / In PDF và **thêm/nhập tài liệu riêng** (`.md`, `.txt`, `.json`).
- **Học viện YHCT**: 32 vị thuốc (có bộ lọc riêng Nam dược Việt Nam & ghi chú dược lý Tây y), 20 bài thuốc cổ phương (*Quân–Thần–Tá–Sứ*), 37 huyệt đạo mã WHO, hướng dẫn Thiệt chẩn / 12 mạch lâm sàng, bảng đại kỵ *Thập bát phản – Thập cửu úy*.
- **Phòng học YHHĐ**: 10 chuyên khảo bệnh học nội khoa chuẩn hướng dẫn Bộ Y tế & quốc tế (VSH/VNHA 2024, QĐ 5481/QĐ-BYT, GINA/GOLD, KDIGO 2024, Dengue BYT...), 14 chỉ số xét nghiệm chuẩn, 10 nhóm thuốc trụ cột và phác đồ xử trí phản vệ **Thông tư 51/2017/TT-BYT**.
- **Kết hợp Đông – Tây y**: Ma trận song chẩn 10 bệnh lý thường gặp tại Việt Nam, bộ tra cứu 16 tương tác *Thảo dược × Thuốc Tây y*, danh mục **30 y thư – giáo trình kinh điển** (có bộ lọc **20 đầu sách từ tủ sách *Y Học* của bạn**).
- **Học cụ tương tác**: Sơ đồ Ngũ Hành SVG, Đồng hồ Tý Ngọ Lưu Chú 12 canh giờ theo giờ thực, Bàn tính lâm sàng (BMI châu Á *IDI & WPRO*, eGFR **CKD-EPI 2021**, quy đổi Glucose & HbA1c → eAG), 32 Flashcards (SM-2), 16 câu trắc nghiệm & ca lâm sàng.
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
