import { StudyDocument } from '../types';

export const CURRICULUM_YHHD_DOCS: StudyDocument[] = [
  {
    id: 'yhhd-sinh-ly-nen-tang',
    title: 'Khoa học Y học Cơ sở: Sinh lý Tim mạch, Hô hấp, Thận & Nội tiết',
    subtitle: 'Tóm tắt trọng tâm theo tinh thần Guyton & Hall và Giải phẫu Netter',
    track: 'yhhd',
    category: 'Y học cơ sở',
    level: 'Cơ bản',
    readMinutes: 16,
    sources: ['Guyton & Hall Textbook of Medical Physiology', 'Atlas Giải phẫu Người (Netter)', 'Robbins Pathologic Basis of Disease'],
    tags: ['Sinh lý học', 'Guyton', 'Tim mạch', 'Hô hấp', 'Thận', 'Nội tiết'],
    summary: 'Tổng hợp những phương trình và cơ chế sinh lý cốt lõi nhất mà mọi sinh viên y khoa và bác sĩ Đông – Tây y cần thuộc nằm lòng để giải thích bệnh sinh.',
    sections: [
      {
        heading: '1. Sinh lý Tim mạch — Ba công thức sống còn',
        bullets: [
          'Huyết áp động mạch trung bình: MAP ≈ DBP + ⅓ (SBP − DBP), đồng thời MAP = Cung lượng tim (CO) × Sức cản mạch hệ thống (SVR).',
          'Cung lượng tim: CO = Nhịp tim (HR) × Thể tích nhát bóp (SV). SV phụ thuộc 3 yếu tố: Tiền gánh (Preload), Sức co bóp (Contractility), Hậu gánh (Afterload).',
          'Định luật Frank–Starling: Trong giới hạn sinh lý, máu về tim càng nhiều (tăng kéo căng cơ tim) → lực co bóp càng mạnh (khi quá ngưỡng → suy tim!).',
          'Liên hệ lâm sàng: Tăng HA chủ yếu do tăng SVR/giữ muối nước → ACEi/ARB/CCB giãn mạch, Lợi tiểu giảm thể tích!',
        ],
      },
      {
        heading: '2. Sinh lý Hô hấp & Trao đổi khí',
        paragraphs: [
          'Trao đổi khí tại phế nang – mao mạch diễn ra theo khuếch tán thụ động qua màng mỏng (O₂ và CO₂). Tỷ số thông khí / tưới máu (V/Q) lý tưởng ~ 0,8. Giảm O₂ máu (SpO₂ < 94%, < 90% nguy kịch!) gặp trong shunt (viêm phổi đông đặc), bất xứng V/Q (hen/COPD/thuyên tắc phổi), hoặc giảm thông khí.',
        ],
        callout: {
          kind: 'key',
          title: 'Cảnh báo ở bệnh nhân COPD mạn tăng CO₂',
          body: 'Mục tiêu SpO₂ thường 88–92% (tránh thở oxy liều cao không kiểm soát làm ức chế trung tâm hô hấp/tăng bất xứng V/Q gây tăng CO₂ máu!).',
        },
      },
      {
        heading: '3. Sinh lý Thận & Hệ RAAS',
        bullets: [
          'Độ lọc cầu thận (GFR) bình thường ~ 90–120 mL/phút/1,73m²; suy giảm dần theo tuổi và bệnh nền (đái tháo đường, tăng huyết áp, NSAIDs).',
          'Hệ RAAS: Khi tưới máu thận giảm → tiết Renin → Angiotensin I → (qua men chuyển ACE) Angiotensin II (co mạch, giữ muối nước qua Aldosterone!).',
          'Thận còn là cơ quan nội tiết: tiết Erythropoietin (tạo hồng cầu — suy thận gây thiếu máu!) và hoạt hóa Vitamin D (suy thận gây loãng xương/hạ Ca²⁺).',
        ],
      },
      {
        heading: '4. Trục Nội tiết & Cân bằng Đường huyết',
        paragraphs: [
          'Mọi trục nội tiết chính đều điều hòa ngược âm tính (negative feedback) từ Vùng dưới đồi → Tuyến yên → Tuyến đích (tuyến giáp TSH/FT4, thượng thận ACTH/Cortisol, sinh dục FSH–LH). Đường huyết được giữ chặt giữa Insulin (tế bào β tụy — hạ đường) và nhóm hormone đối kháng (Glucagon, Cortisol, Adrenalin, GH — tăng đường).',
        ],
      },
    ],
  },
  {
    id: 'yhhd-tiep-can-lam-sang',
    title: 'Tiếp cận Bệnh nhân Lâm sàng: OPQRST · SOAP · Dấu hiệu sinh tồn',
    subtitle: 'Khung khám chuẩn hóa giúp không bỏ sót chẩn đoán nguy hiểm',
    track: 'yhhd',
    category: 'Khám & Cận lâm sàng',
    level: 'Cơ bản',
    readMinutes: 13,
    sources: ['Bates’ Guide to Physical Examination', 'Harrison’s Principles of Internal Medicine'],
    tags: ['SOAP', 'OPQRST', 'Sinh hiệu', 'Khám lâm sàng', 'NEWS2'],
    summary: 'Quy trình chuẩn hỏi bệnh, phân tích triệu chứng đau theo OPQRST, ghi chép bệnh án SOAP và đánh giá 5 dấu hiệu sinh tồn để phát hiện sớm bệnh nhân nặng.',
    sections: [
      {
        heading: '1. Khai thác triệu chứng đau chuẩn — OPQRST',
        table: {
          headers: ['Chữ cái', 'Câu hỏi trọng tâm', 'Ví dụ phân biệt đau ngực'],
          rows: [
            ['O — Onset', 'Khởi phát đột ngột hay từ từ? Đang làm gì?', 'Đột ngột như xé → nghi bóc tách ĐMC / tràn khí màng phổi!'],
            ['P — Provocation / Palliation', 'Gì làm tăng / giảm đau?', 'Tăng khi gắng sức, giảm khi nghỉ → đau thắt ngực ổn định. Tăng khi nằm ngửa → viêm màng ngoài tim / GERD.'],
            ['Q — Quality', 'Tính chất đau (đè nặng, rát, nhói, quặn)?', 'Đè siết sau xương ức → tim; rát nóng → GERD; quặn từng cơn → sỏi/tắc ruột.'],
            ['R — Region / Radiation', 'Vị trí & hướng lan?', 'Lan vai/cánh tay trái/hàm dưới → tim; lan xuyên ra sau lưng → tụy / ĐMC.'],
            ['S — Severity', 'Mức độ 1–10?', 'Đánh giá đáp ứng trước–sau can thiệp.'],
            ['T — Timing', 'Kéo dài bao lâu? Liên tục hay từng cơn?', 'Đau ngực > 20 phút không giảm nghỉ → nghi Hội chứng vành cấp!'],
          ],
        },
      },
      {
        heading: '2. Ngưỡng báo động 5 Dấu hiệu sinh tồn ở người lớn',
        bullets: [
          'Mạch (HR): Bình thường 60–100 lần/phút (< 50 hoặc > 110–120 cần đánh giá khẩn!).',
          'Huyết áp (BP): Bình thường < 120/80; tụt HA (SBP < 90 mmHg) = nghi SỐC; ≥ 180/120 kèm tổn thương cơ quan = cấp cứu THA.',
          'Nhịp thở (RR): Bình thường 12–20 lần/phút; RR ≥ 22 (một tiêu chí qSOFA!) là chỉ báo SỚM nhất của diễn biến nặng!',
          'SpO₂: Bình thường 95–100%; < 94% cần đánh giá oxy; < 90% suy hô hấp nặng (riêng COPD mạn ổn định 88–92%).',
          'Nhiệt độ: Sốt ≥ 38°C; hạ thân nhiệt < 36°C (cũng có thể là sốc nhiễm khuẩn nặng!).',
          'Tri giác (AVPU): Alert → Voice → Pain → Unresponsive.',
        ],
      },
      {
        heading: '3. Cấu trúc Bệnh án SOAP (hữu ích cho cả phòng khám Đông – Tây y)',
        paragraphs: [
          'S (Subjective — Chủ quan): Lý do vào viện, bệnh sử, tiền sử, thuốc Tây + THUỐC ĐÔNG Y/TPCN đang dùng, dị ứng!\nO (Objective — Khách quan): Sinh hiệu, khám cơ quan, thiệt/mạch chẩn, kết quả xét nghiệm.\nA (Assessment — Đánh giá): Chẩn đoán xác định/phân biệt YHHĐ + thể bệnh YHCT.\nP (Plan — Kế hoạch): Cận lâm sàng cần thêm, phác đồ điều trị, kiểm tra tương tác thuốc, hẹn tái khám & dặn dấu hiệu CỜ ĐỎ!',
        ],
      },
    ],
  },
  {
    id: 'yhhd-ecg-xquang-can-lam-sang',
    title: 'Nhập môn Đọc Xét nghiệm, ECG 12 chuyển đạo & X-quang ngực thẳng',
    subtitle: 'Tài liệu đọc nhanh dành cho sinh viên và bác sĩ tuyến cơ sở',
    track: 'yhhd',
    category: 'Khám & Cận lâm sàng',
    level: 'Trung cấp',
    readMinutes: 15,
    sources: ['Harrison’s Principles of Internal Medicine', 'Dubin Rapid Interpretation of EKG'],
    tags: ['ECG', 'X-quang ngực', 'ABCDE', 'Khí máu', 'CBC'],
    summary: 'Quy trình đọc hệ thống từng bước không bỏ sót: ECG 12 chuyển đạo (7 bước), X-quang ngực thẳng (ABCDE), thiếu máu qua MCV và khí máu động mạch cơ bản.',
    sections: [
      {
        heading: '1. Bảy bước đọc nhanh Điện tâm đồ (ECG)',
        bullets: [
          '1. Hành chính & tốc độ chuẩn: 25 mm/s, biên độ 10 mm/mV (1 ô lớn = 0,20s; 1 ô nhỏ = 0,04s).',
          '2. Tần số tim (Rate): Nhịp đều ≈ 300 / số ô lớn giữa 2 đỉnh R (nhịp không đều: đếm số QRS trong 6 giây × 10).',
          '3. Nhịp (Rhythm): Có sóng P đứng trước mỗi QRS, P dương ở DII/âm ở aVR không? Đều hay không đều (không đều + mất sóng P → nghi Rung nhĩ!)?',
          '4. Trục tim (Axis): Dựa vào DI & aVF (bình thường DI +, aVF +).',
          '5. Khoảng PR & QRS: PR 0,12–0,20s (> 0,20s → block AV độ I); QRS < 0,12s (rộng → block nhánh / nhịp thất!).',
          '6. Đoạn ST & sóng T: ST chênh lên ≥ 1–2 mm theo vùng chuyển đạo liên tiếp → NGHI STEMI (nhồi máu cơ tim ST chênh lên — báo tim mạch can thiệp ngay!).',
          '7. Khoảng QTc: Kéo dài (> 470–480 ms) → nguy cơ xoắn đỉnh!',
        ],
      },
      {
        heading: '2. Đọc X-quang ngực thẳng — Quy tắc ABCDE',
        bullets: [
          'A (Airway): Khí quản có ở chính giữa không (lệch → tràn khí áp lực / xẹp phổi / tràn dịch lớn)?',
          'B (Breathing): Trường phổi hai bên có sáng đều không? Đám mờ đông đặc (viêm phổi), mất vân phổi (tràn khí)?',
          'C (Circulation / Cardiac): Chỉ số tim/ngực (CTR) < 0,50 trên phim chụp sau–trước (PA) đứng? Rốn phổi?',
          'D (Diaphragm / Disability): Hai vòm hoành rõ, góc sườn hoành nhọn (tù → tràn dịch màng phổi)? Có liềm hơi dưới hoành (thủng tạng rỗng!)?',
          'E (Everything else): Xương sườn (gãy?), mô mềm, bóng khí, ống thông/pacemaker.',
        ],
      },
      {
        heading: '3. Phân loại nhanh Thiếu máu (Hb thấp) dựa trên MCV',
        table: {
          headers: ['Phân loại', 'MCV (fL)', 'Nguyên nhân thường gặp tại Việt Nam'],
          rows: [
            ['Hồng cầu nhỏ nhược sắc', '< 80', 'Thiếu sắt (mất máu rỉ rả tiêu hóa/rong kinh!) · Thalassemia (rất phổ biến tại VN — kiểm tra Ferritin & điện di Hb!)'],
            ['Hồng cầu bình thường', '80 – 100', 'Mất máu cấp, bệnh mạn tính, suy thận (thiếu EPO), suy tủy'],
            ['Hồng cầu to', '> 100', 'Thiếu Vitamin B12 (ăn chay trường/Metformin lâu/cắt dạ dày), thiếu Folate, bệnh gan/rượu, suy giáp'],
          ],
        },
      },
    ],
  },
  {
    id: 'yhhd-duoc-ly-adme',
    title: 'Dược lý học Lâm sàng: ADME, Chỉnh liều thận & An toàn Kê đơn',
    subtitle: 'Trụ cột an toàn dùng thuốc theo tinh thần Goodman & Gilman',
    track: 'yhhd',
    category: 'Dược lý học',
    level: 'Trung cấp',
    readMinutes: 14,
    sources: ['Goodman & Gilman’s The Pharmacological Basis of Therapeutics', 'Dược thư Quốc gia Việt Nam'],
    tags: ['ADME', 'CYP450', 'Dược lý', 'Kháng sinh', 'An toàn thuốc'],
    summary: '4 giai đoạn dược động học ADME, vai trò CYP450 trong tương tác thuốc Tây – Đông y, 5 đúng an toàn dùng thuốc và sai lầm thường gặp trong kê đơn.',
    sections: [
      {
        heading: '1. Dược động học (ADME — Cơ thể làm gì với thuốc)',
        bullets: [
          'A (Absorption — Hấp thu): Bị ảnh hưởng bởi thức ăn, pH dạ dày (PPI) và tạo phức chelat (ion Ca²⁺/Mg²⁺/Fe²⁺ trong khoáng vật YHCT như Thạch cao, Mẫu lệ!).',
          'D (Distribution — Phân bố): Thuốc gắn mạnh protein huyết tương (như Warfarin ~99%) dễ bị đẩy ra gây ngộ độc nếu có tương tác cạnh tranh.',
          'M (Metabolism — Chuyển hóa): Chủ yếu tại GAN qua hệ CYP450 (CYP3A4, CYP2C9, CYP2C19, CYP2D6). Nhiều thảo dược ức chế hoặc cảm ứng CYP450 làm thuốc Tây tăng độc tính hoặc mất tác dụng!',
          'E (Excretion — Thải trừ): Chủ yếu qua THẬN (phải tính eGFR CKD-EPI 2021 để chỉnh liều Metformin, DOAC, kháng sinh, Allopurinol...!) và qua mật.',
        ],
      },
      {
        heading: '2. Những "cặp sai lầm" cần tránh trong kê đơn thực tế',
        bullets: [
          'Bộ ba gây tổn thương thận cấp ("Triple Whammy"): ACEi/ARB + Lợi tiểu + NSAIDs!',
          'Kê kháng sinh cho cảm lạnh/viêm họng do virus → không khỏi mà gây đề kháng kháng sinh & loạn khuẩn.',
          'Dùng đồng thời Omeprazole với Clopidogrel (ức chế CYP2C19 làm giảm hoạt hóa Clopidogrel → nên đổi sang Pantoprazole!).',
          'Ngưng đột ngột Corticoid toàn thân sau dùng kéo dài (> 2–3 tuần) → nguy cơ SUY THƯỢNG THẬN CẤP tử vong!',
          'Uống Paracetamol quá 3–4 g/ngày (người lớn khỏe; thấp hơn ở người bệnh gan/uống rượu) → ngộ độc hoại tử gan cấp.',
        ],
      },
    ],
  },
  {
    id: 'yhhd-cap-cuu-abcde-redflags',
    title: 'Cấp cứu Cơ bản ABCDE, CPR & Dấu hiệu Cờ đỏ Toàn diện',
    subtitle: 'Kỹ năng sống còn trước khi nghĩ đến bất kỳ phác đồ mãn tính hay YHCT nào',
    track: 'yhhd',
    category: 'Cấp cứu & An toàn',
    level: 'Lâm sàng',
    readMinutes: 14,
    sources: ['Thông tư 51/2017/TT-BYT', 'AHA BLS Guidelines', 'Hội Đột quỵ VN'],
    tags: ['ABCDE', 'CPR', 'Phản vệ', 'BE-FAST', 'Cờ đỏ'],
    summary: 'Tiếp cận bệnh nhân nặng theo trình tự ABCDE, thông số ép tim ngoài lồng ngực CPR chuẩn, xử trí phản vệ và bảng 8 tình huống cờ đỏ phải chuyển cấp cứu ngay.',
    sections: [
      {
        heading: '1. Trình tự đánh giá cấp cứu ABCDE',
        bullets: [
          'A (Airway — Đường thở): Có nói chuyện được bình thường không? Tắc nghẽn/phù lưỡi/dị vật → ngửa đầu nâng cằm, hút đờm.',
          'B (Breathing — Hô hấp): Nhịp thở, SpO₂, tím tái, co kéo cơ hô hấp phụ → cho thở oxy nếu thiếu oxy.',
          'C (Circulation — Tuần hoàn): Mạch, HA, thời gian đổ đầy mao mạch (CRT < 2s), màu da/chi lạnh ẩm → lập 2 đường truyền tĩnh mạch lớn.',
          'D (Disability — Thần kinh): Tri giác AVPU/GCS, đồng tử, ĐƯỜNG HUYẾT MAO MẠCH TẠI GIƯỜNG (đừng bao giờ quên "D: Don’t Ever Forget Glucose"!).',
          'E (Exposure — Bộc lộ toàn thân): Tìm ban xuất huyết, mày đay, chấn thương, chảy máu ẩn, đồng thời giữ ấm!',
        ],
      },
      {
        heading: '2. Thông số vàng CPR người lớn (AHA BLS)',
        bullets: [
          'Xác nhận ngừng thở/thở ngáp + mất mạch cảnh (tối đa 10 giây) → Gọi 115 + mang AED ngay!',
          'Tần số ép tim: 100 – 120 lần/phút tại ½ dưới xương ức.',
          'Độ sâu: 5 – 6 cm; để lồng ngực nảy lên hoàn toàn sau mỗi nhịp ép.',
          'Tỷ lệ ép tim : thổi ngạt (khi có dụng cụ/kỹ năng): 30 : 2 (người dân không quen thổi ngạt → ép tim liên tục chất lượng cao!).',
          'Dán máy khử rung AED ngay khi có và làm theo chỉ dẫn âm thanh.',
        ],
      },
      {
        heading: '3. Bảng 8 Dấu hiệu Cờ đỏ tối khẩn (Tuyệt đối không trì hoãn ở phòng khám)',
        table: {
          headers: ['Triệu chứng cờ đỏ', 'Bệnh lý đe dọa tính mạng cần nghĩ ngay'],
          rows: [
            ['Đau ngực đè nặng > 15–20p, vã mồ hôi lạnh', 'Nhồi máu cơ tim cấp / Bóc tách động mạch chủ'],
            ['Méo miệng, yếu nửa người, nói ngọng (BE-FAST)', 'Đột quỵ não cấp (giờ vàng rt-PA ≤ 4,5h!)'],
            ['Mày đay + khàn tiếng/khó thở/tụt HA sau thuốc/ăn', 'Sốc phản vệ (Adrenalin tiêm bắp NGAY!)'],
            ['Đau đầu dữ dội "sét đánh" (10/10 trong giây đầu)', 'Xuất huyết dưới nhện'],
            ['Nôn ra máu hoặc tiêu phân đen hắc ín', 'Xuất huyết tiêu hóa trên'],
            ['Đau lưng kèm bí tiểu / tê vùng yên ngựa', 'Hội chứng chùm đuôi ngựa (mổ cấp cứu!)'],
            ['Sốt xuất huyết ngày 3–7 hết sốt + đau bụng/lạnh chi', 'Sốc sốt xuất huyết Dengue'],
            ['Ý nghĩ tự hại / có kế hoạch tự sát', 'Cấp cứu tâm thần khẩn cấp'],
          ],
        },
      },
    ],
  },
  {
    id: 'yhhd-ebm-y-hoc-thuc-chung',
    title: 'Y học Thực chứng (EBM) & Phương pháp đánh giá tài liệu Y khoa',
    subtitle: 'Cách đọc hiểu nghiên cứu lâm sàng và áp dụng công tâm cho cả Đông – Tây y',
    track: 'yhhd',
    category: 'Dự phòng & EBM',
    level: 'Trung cấp',
    readMinutes: 11,
    sources: ['User’s Guides to the Medical Literature (JAMA)', 'Oxford Centre for Evidence-Based Medicine'],
    tags: ['EBM', 'RCT', 'Meta-analysis', 'NNT', 'Nghiên cứu'],
    summary: 'Phân tầng bằng chứng từ ý kiến chuyên gia đến Meta-analysis/RCT, cách hiểu nhanh p-value, khoảng tin cậy 95%, NNT và tránh thiên kiến khi đọc tài liệu YHCT/YHHĐ.',
    sections: [
      {
        heading: '1. Tháp bằng chứng (từ mạnh nhất xuống thấp hơn)',
        bullets: [
          '1. Tổng quan hệ thống & Phân tích gộp (Systematic Review / Meta-analysis của nhiều RCT chất lượng cao).',
          '2. Thử nghiệm lâm sàng ngẫu nhiên có đối chứng (RCT — tiêu chuẩn vàng kiểm chứng hiệu quả thuốc/châm cứu!).',
          '3. Nghiên cứu đoàn hệ (Cohort — tiến cứu/hồi cứu).',
          '4. Nghiên cứu bệnh – chứng (Case–control).',
          '5. Báo cáo loạt ca / Ca lâm sàng (Case series / Case report — hữu ích phát hiện tín hiệu hiếm hoặc tương tác thuốc!).',
          '6. Ý kiến chuyên gia / Nghiên cứu in vitro / Trên động vật (bước giả thuyết ban đầu, CHƯA đủ để khẳng định chữa khỏi trên người!).',
        ],
      },
      {
        heading: '2. Phân biệt "Ý nghĩa thống kê" vs "Ý nghĩa lâm sàng"',
        paragraphs: [
          'Một nghiên cứu cỡ mẫu rất lớn có thể cho p < 0,01 (có ý nghĩa thống kê) nhưng mức hạ huyết áp chỉ 1 mmHg (ít ý nghĩa lâm sàng!). Hãy nhìn thêm Khoảng tin cậy 95% (95% CI), Mức giảm nguy cơ tuyệt đối (ARR) và NNT (Number Needed to Treat — số bệnh nhân cần điều trị để ngăn được 1 biến cố bất lợi).',
        ],
        callout: {
          kind: 'bridge',
          title: 'Áp dụng EBM công bằng cho YHCT',
          body: 'Không nên bác bỏ YHCT chỉ vì "chưa nhiều RCT", nhưng càng không nên dùng "người hàng xóm uống khỏi" làm bằng chứng chắc chắn! Ưu tiên những ứng dụng YHCT đã có RCT/khuyến cáo ủng hộ (như châm cứu giảm đau lưng/đau đầu mạn/buồn nôn, Thái cực quyền ngừa té ngã, gừng giảm nôn thai kỳ) và luôn kiểm chứng an toàn!',
        },
      },
    ],
  },
  {
    id: 'integrative-phuong-phap-ket-hop',
    title: 'Nguyên lý Kết hợp Đông – Tây Y An toàn & Hiệu quả tại Việt Nam',
    subtitle: 'Tư duy "Bổ khuyết lẫn nhau" đặt lợi ích và sinh mạng người bệnh lên trên hết',
    track: 'integrative',
    category: 'Tích hợp Đông – Tây',
    level: 'Lâm sàng',
    readMinutes: 14,
    sources: ['Bộ Y tế Việt Nam — Kết hợp YHCT & YHHĐ', 'WHO Traditional Medicine Strategy'],
    tags: ['Đông Tây y kết hợp', 'An toàn người bệnh', 'Tư duy lâm sàng'],
    summary: 'Mô hình 4 trụ cột kết hợp YHHĐ và YHCT trên thực tế Việt Nam: bệnh cấp ưu tiên Tây y, bệnh mạn phối hợp tối ưu, phòng bệnh phát huy dưỡng sinh, và tránh tuyệt đối vùng nguy hiểm.',
    sections: [
      {
        heading: '1. Khi nào ưu tiên YHHĐ · Khi nào phát huy YHCT?',
        table: {
          headers: ['Giai đoạn / Nhóm bệnh', 'Vai trò trụ cột YHHĐ', 'Vai trò phối hợp YHCT'],
          rows: [
            ['Cấp cứu, ngoại khoa, nhiễm khuẩn nặng', 'CHỦ ĐẠO TUYỆT ĐỐI (tiêu sợi huyết, Adrenalin, kháng sinh, truyền dịch, phẫu thuật).', 'Chưa can thiệp hoặc chỉ hỗ trợ sau khi đã hoàn toàn ổn định sinh hiệu!'],
            ['Bệnh mạn không lây (THA, ĐTĐ, suy tim)', 'Chẩn đoán chuẩn, kiểm soát đích (HA, HbA1c, LDL-C), giảm biến chứng tử vong.', 'Châm cứu/dưỡng sinh giảm stress, ngủ ngon, cải thiện triệu chứng & hỗ trợ an toàn.'],
            ['Cơ xương khớp, đau mạn, PHCN đột quỵ', 'Loại trừ cờ đỏ/ác tính, tập VLTL, thuốc giảm đau ngắn ngày.', 'THẾ MẠNH HÀNG ĐẦU: điện châm, xoa bóp bấm huyệt, thuốc đúng thể giảm lệ thuộc NSAIDs!'],
            ['Rối loạn chức năng & Dự phòng dưỡng sinh', 'Tầm soát loại trừ thực thể (ung thư, cường giáp, trầm cảm nặng).', 'Điều hòa toàn thân (Tiêu dao, Quy tỳ, dưỡng sinh theo 12 canh giờ & 4 mùa).'],
          ],
        },
      },
      {
        heading: '2. Bốn nguyên tắc "Không bao giờ quên" khi kết hợp',
        bullets: [
          '1. Chẩn đoán song song ("Song chẩn"): luôn có chẩn đoán YHHĐ (ICD-10) để loại trừ bệnh nặng song hành biện chứng Bát cương/Tạng phủ YHCT.',
          '2. Khai thác thuốc toàn diện: Hỏi cả thuốc kê đơn Tây y lẫn thuốc Nam, cao lá, thực phẩm chức năng, trà thảo dược!',
          '3. Rà soát tương tác & dược liệu bẩn: Đặc biệt kiểm tra Warfarin/DOAC, Digoxin, lợi tiểu, thuốc hạ đường huyết và cảnh giác thuốc hoàn tán trôi nổi trộn Corticoid.',
          '4. Giãn cách thời gian uống: Uống thuốc sắc Đông y cách thuốc Tây tối thiểu 1,5 – 2 giờ (nhất là kháng sinh, levothyroxine, PPI, sắt).',
        ],
        callout: {
          kind: 'classic',
          title: 'Lời dặn học thuật',
          body: 'Đông y mạnh về "chỉnh thể, điều hòa, dưỡng sinh, chữa người bệnh". Tây y mạnh về "phân tích vi mô, chẩn đoán xác định, cấp cứu, kiểm soát đích". Người thầy thuốc giỏi trong thời đại mới biết lấy tinh hoa cả hai mà vẫn giữ đôi chân vững chắc trên nền Y học thực chứng.',
        },
      },
    ],
  },
];
