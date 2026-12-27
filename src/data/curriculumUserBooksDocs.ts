import { StudyDocument } from '../types';

export const CURRICULUM_USER_BOOKS_DOCS: StudyDocument[] = [
  {
    id: 'yhct-phan-biet-chung-hau-chung-trang',
    title: 'Chẩn đoán Phân biệt Chứng trạng & Chứng hậu Đông y',
    subtitle: 'Tổng hợp phương pháp biện chứng theo hai bộ sách lớn của Lương y Nguyễn Thiên Quyến',
    track: 'yhct',
    category: 'Chẩn đoán học',
    level: 'Lâm sàng',
    readMinutes: 15,
    sources: [
      'Chẩn đoán phân biệt chứng hậu trong Đông y — Nguyễn Thiên Quyến',
      'Chẩn đoán phân biệt chứng trạng trong Đông y — Nguyễn Thiên Quyến & Đào Trọng Cường',
    ],
    tags: ['Chứng hậu', 'Chứng trạng', 'Nguyễn Thiên Quyến', 'Chẩn đoán phân biệt', 'Tủ sách Y Học'],
    summary: 'Phân biệt rõ "Chứng trạng" (triệu chứng đơn lẻ — hơn 600 chứng) và "Chứng hậu" (hội chứng bệnh cơ), kèm bảng đối chiếu các chứng hay nhầm lẫn nhất trên lâm sàng Đông y.',
    sections: [
      {
        heading: '1. Phân biệt "Chứng trạng" vs "Chứng hậu"',
        bullets: [
          'Chứng trạng (Triệu chứng): biểu hiện cụ thể người bệnh than phiền hoặc bác sĩ quan sát được (sốt, ho, đau đầu, chóng mặt, mất ngủ, vàng da, lưỡi đỏ...). Sách của Lương y Nguyễn Thiên Quyến & Đào Trọng Cường phân tích hơn 600 chứng trạng theo 3 bước: (1) Khái niệm, (2) Phân biệt lâm sàng, (3) Trích dẫn y văn cổ điển.',
          'Chứng hậu (Hội chứng): tổ hợp các triệu chứng cùng phản ánh MỘT bản chất bệnh cơ tại một thời điểm (vị trí + tính chất + tà/chính — VD: Can dương thượng cang, Tâm tỳ lưỡng hư, Thấp nhiệt trung tiêu).',
          'Mục đích tối thượng: "Đồng bệnh dị trị, dị bệnh đồng trị" — hai người cùng mất ngủ (cùng bệnh danh) nhưng chứng hậu khác nhau phải dùng hai bài thuốc hoàn toàn khác nhau!',
        ],
      },
      {
        heading: '2. Bảng Phân biệt nhanh các Chứng trạng thường gặp',
        table: {
          headers: ['Chứng trạng', 'Nhóm Thực / Nhiệt', 'Nhóm Hư / Hàn', 'Cảnh giác YHHĐ cần loại trừ'],
          rows: [
            ['Đau đầu (Đầu thống)', 'Đau dữ dội, căng giật, sợ gió/nóng, mạch phù hoặc huyền → Ngoại cảm, Can dương, Huyết ứ.', 'Đau âm ỉ khi mệt, thích xoa ấm, hoa mắt → Khí hư, Huyết hư, Thận tinh hư.', 'Đau sét đánh (xuất huyết dưới nhện), sốt cứng gáy (viêm màng não), yếu liệt (đột quỵ)!'],
            ['Ho (Khái thấu)', 'Ho vang, đờm vàng dính hoặc khạc khó, họng đỏ → Phong nhiệt, Đàm nhiệt.', 'Ho yếu kéo dài, đờm trắng loãng hoặc ho khan ít đờm → Phế khí/âm hư, Thận hư.', 'Ho ra máu, sụt cân, sốt chiều > 2 tuần (lao phổi / ung thư phổi), khó thở SpO₂ giảm!'],
            ['Chóng mặt (Huyễn vựng)', 'Quay cuồng, đầu nặng buồn nôn (Đàm thấp) hoặc mặt đỏ cáu gắt (Can dương).', 'Hoa mắt khi đứng dậy, mệt mỏi sắc nhợt (Khí huyết hư), ù tai (Thận âm hư).', 'Hội chứng tiền đình trung ương / đột quỵ hố sau (nhìn đôi, nói ngọng, thất điều)!'],
            ['Đau vùng thượng vị', 'Đau cự án, nóng rát ợ chua, táo bón → Vị nhiệt, Thực tích, Can khí phạm vị.', 'Đau thiện án, thích ấm, lạnh bụng tiêu lỏng → Tỳ vị hư hàn.', 'Nhồi máu cơ tim thành dưới (đau thượng vị!), thủng dạ dày, viêm tụy cấp, xuất huyết tiêu hóa!'],
            ['Mất ngủ (Thất miên)', 'Bồn chồn, đắng miệng, mơ sợ → Tâm hỏa, Can uất hóa hỏa, Đàm nhiệt.', 'Khó ngủ hay quên hồi hộp (Tâm tỳ hư) hoặc tỉnh sớm nóng lòng bàn tay (Tâm thận bất giao).', 'Cường giáp, ngưng thở khi ngủ (OSA), trầm cảm nặng có ý nghĩ tự hại!'],
          ],
        },
        callout: {
          kind: 'classic',
          title: 'Giá trị của cặp sách Nguyễn Thiên Quyến',
          body: 'Trong thực hành, hãy tra cuốn "Chứng trạng" khi bệnh nhân kể một triệu chứng mơ hồ (VD: khát nhưng không muốn uống nhiều → có thể là thấp nhiệt hoặc ứ huyết chứ không phải thực nhiệt!), rồi đối chiếu sang cuốn "Chứng hậu" để chốt chính xác thể bệnh và pháp trị.',
        },
      },
    ],
  },
  {
    id: 'yhct-binh-hanh-cham-thap-chi-dao',
    title: 'Bình Hành Châm (Vương Văn Viễn) & Bấm huyệt Thập Chỉ Đạo (Hoàng Duy Tân)',
    subtitle: 'Hai phương pháp thực hành châm – bấm huyệt nổi tiếng trong tủ sách Y Học của bạn',
    track: 'yhct',
    category: 'Châm cứu học',
    level: 'Lâm sàng',
    readMinutes: 14,
    sources: [
      'Tài liệu Bình Hành Châm — GS. Vương Văn Viễn',
      'Bài giảng Thập Chỉ Đạo — Lương y Hoàng Duy Tân',
      'Học Châm Cứu Bằng Hình Ảnh — Lê Quý Ngưu',
    ],
    tags: ['Bình Hành Châm', 'Thập Chỉ Đạo', 'Vương Văn Viễn', 'Hoàng Duy Tân', 'Lê Quý Ngưu', 'Tủ sách Y Học'],
    summary: 'Tóm lược nguyên lý chọn huyệt cắt ngang – đối ứng trái/phải của Bình Hành Châm (38 huyệt cân bằng), kỹ thuật dẫn máu ngoại vi của Thập Chỉ Đạo, cùng lưu ý an toàn thực chứng.',
    sections: [
      {
        heading: '1. Bình Hành Châm (Bình Hoành Châm) — GS. Vương Văn Viễn',
        paragraphs: [
          'Bình Hành Châm nhấn mạnh khả năng tự cân bằng của hệ thần kinh – thể dịch trung ương: dùng kim kích thích nhanh các huyệt đặc hiệu ở XA vùng bệnh (thường đối bên hoặc trên–dưới) để điều chỉnh tín hiệu thần kinh.',
        ],
        bullets: [
          '3 nguyên tắc lấy huyệt kinh điển: (1) Lấy huyệt cắt ngang thần kinh / giao thoa (trên chữa dưới, dưới chữa trên), (2) Lấy huyệt đối ứng trái – phải (đau vai phải châm bên trái và ngược lại), (3) Châm một bên, ít huyệt (thường 1–2 huyệt trọng điểm).',
          'Thủ pháp đặc trưng: châm nhanh, tìm đắc khí tê lan, nhiều huyệt rút kim ngay hoặc lưu kim ngắn kết hợp "động khí châm pháp" (yêu cầu người bệnh vận động nhẹ vùng đau khi có kích thích).',
          'Các huyệt thường nhắc trong bộ 38 huyệt Bình Hoành Châm: Kiên thống (đau vai), Đồn thống (đau mông/thần kinh tọa), Yêu thống (đau lưng), Thăng đề, Giáng áp, Giáng đường... *(Tên huyệt phản ánh mục tiêu kinh nghiệm — KHÔNG hiểu theo nghĩa chữa khỏi dứt điểm bệnh nội tiết hay tim mạch!)*',
        ],
      },
      {
        heading: '2. Bấm huyệt Thập Chỉ Đạo (Thập Thủ Đạo) — Lương y Hoàng Duy Tân',
        bullets: [
          'Khái niệm: Hệ thống bấm huyệt KHÔNG dùng kim (phát triển từ truyền thống cụ Huỳnh Thị Lịch và được Lương y Hoàng Duy Tân hệ thống hóa bằng giáo trình & hình ảnh), chủ yếu tác động trên đầu ngón tay/chân và các "khóa" huyết mạch vùng nếp gấp khớp.',
          'Cơ chế kinh nghiệm: Bấm – khóa – mở nhẹ các điểm vùng chi để tạo phản xạ tăng tuần hoàn ngoại vi, làm ấm tay chân và hỗ trợ thư giãn cơ co cứng sau chấn thương/tai biến.',
          'Kết hợp cực tốt với sách "Học Châm Cứu Bằng Hình Ảnh" của Lê Quý Ngưu (336 trang) và "Huyệt vị kinh lạc cơ thể người" để đối chiếu mốc giải phẫu xương–cơ trước khi bấm hoặc châm!',
        ],
      },
      {
        heading: '3. Cảnh báo An toàn Y học Thực chứng (Bắt buộc nhớ!)',
        callout: {
          kind: 'safety',
          title: 'Giới hạn của Bình Hành Châm & Thập Chỉ Đạo',
          body: 'Các huyệt mang tên "Giáng đường" hay "Giáng áp", hoặc thủ thuật bấm "khóa tĩnh mạch", TUYỆT ĐỐI KHÔNG thay thế thuốc hạ áp (ACEi/ARB/CCB), Insulin/Metformin hay cấp cứu đột quỵ! Không thực hiện kỹ thuật khóa mạch mạnh ở người suy giãn tĩnh mạch có huyết khối (DVT), xơ vữa nặng, bàn chân đái tháo đường loét/giảm cảm giác, phụ nữ mang thai hoặc bệnh nhân đang dùng thuốc kháng đông (Warfarin/DOAC).',
        },
      },
    ],
  },
  {
    id: 'yhct-ngoai-khoa-co-truyen',
    title: 'Ngoại khoa Y học Cổ truyền: Mụn nhọt, Da liễu, Trĩ & Chấn thương',
    subtitle: 'Tổng quan theo Giáo trình Ngoại khoa YHCT (Phạm Văn Trịnh – Lê Lương Đống & HV YDCT VN)',
    track: 'yhct',
    category: 'Ngoại khoa YHCT',
    level: 'Trung cấp',
    readMinutes: 13,
    sources: [
      'Ngoại khoa Y học cổ truyền — PGS.TS. Phạm Văn Trịnh & TS. Lê Lương Đống (ĐH Y Hà Nội)',
      'Giáo trình Ngoại khoa YHCT — TS.BS. Nguyễn Thế Thịnh (HV YDCT VN)',
    ],
    tags: ['Ngoại khoa YHCT', 'Mụn nhọt', 'Da liễu', 'Trĩ', 'Chấn thương', 'Tủ sách Y Học'],
    summary: 'Phạm vi khác biệt giữa Ngoại khoa YHCT và YHHĐ, biện chứng Dương chứng vs Âm chứng của đinh nhọt, 3 phép Tiêu – Thác – Bổ và ranh giới an toàn với phẫu thuật/kháng sinh hiện đại.',
    sections: [
      {
        heading: '1. Phạm vi & Biện chứng Dương chứng – Âm chứng',
        paragraphs: [
          'Khác với YHHĐ (gắn với phẫu thuật), Ngoại khoa YHCT bao gồm các bệnh ngoài da, mụn nhọt (ung, thư, đinh, đơn độc), viêm hạch, viêm tuyến vú, trĩ – hậu môn trực tràng, bỏng, chấn thương xương khớp và côn trùng/thú cắn.',
        ],
        table: {
          headers: ['Tiêu chí', 'Dương chứng (Nhiệt / Cấp)', 'Âm chứng (Hàn / Hư / Mạn)'],
          rows: [
            ['Sắc da & nhiệt độ', 'Đỏ tươi, nóng rát, sưng vồng rõ', 'Không đỏ hoặc thâm xỉn, lạnh/ấm vừa, lan tỏa không rõ ranh'],
            ['Cảm giác đau', 'Đau nhói cự án, mủ đặc vàng', 'Đau âm ỉ hoặc ít đau, mủ loãng đục lâu liền'],
            ['Diễn tiến', 'Phát nhanh, dễ vỡ mủ & liền nếu xử đúng', 'Dai dẳng, khó gom mủ, suy nhược kèm'],
            ['Pháp trị chính', 'Thanh nhiệt giải độc, hoạt huyết tiêu thũng', 'Ôn dương tán hàn, ích khí thác độc'],
          ],
        },
      },
      {
        heading: '2. Ba phép trị lớn trong Ngoại khoa YHCT',
        bullets: [
          'Tiêu pháp (giai đoạn đầu chưa hóa mủ): thanh nhiệt giải độc (Ngũ vị tiêu độc ẩm, Kim ngân hoa, Liên kiều, Bồ công anh) giúp tán sưng.',
          'Thác pháp (mủ đã thành nhưng khó vỡ, chính khí yếu): bổ khí huyết để đẩy mủ ra ngoài (Thác lý tiêu độc ẩm — Hoàng kỳ, Đương quy, Xuyên khung...).',
          'Bổ pháp (sau vỡ mủ, vết loét lâu liền): kiện tỳ ích khí dưỡng huyết sinh cơ (Bát trân thang, Thập toàn đại bổ).',
        ],
      },
      {
        heading: '3. Cờ đỏ bắt buộc chuyển Ngoại khoa / Cấp cứu YHHĐ',
        callout: {
          kind: 'safety',
          title: 'Không tự đắp lá lên vết thương hở hay ổ áp xe nặng!',
          body: 'TUYỆT ĐỐI không đắp lá cây sống chưa vô khuẩn lên mụn nhọt vùng mặt ("tam giác nguy hiểm" mũi–môi → nguy cơ huyết khối xoang hang!), vết bỏng sâu, hay vết thương hở (nguy cơ uốn ván, hoại tử nhiễm khuẩn huyết!). Sốt cao rét run, sưng lan nhanh (viêm mô tế bào), gãy xương, thoát vị trĩ nghẹt, vết thương chó/rắn cắn phải đi bệnh viện tiêm huyết thanh/kháng sinh/phẫu thuật ngay!',
        },
      },
    ],
  },
  {
    id: 'yhct-kinh-dich-nan-kinh',
    title: 'Ứng dụng Kinh Dịch trong Y lý YHCT & Tinh hoa Biển Thước Nạn Kinh',
    subtitle: 'Giải mã nguồn gốc Âm Dương quẻ hào, Bát quái tạng tượng và 81 vấn đáp kinh điển',
    track: 'classic',
    category: 'Y thư Kinh điển',
    level: 'Trung cấp',
    readMinutes: 14,
    sources: [
      'Ứng dụng của Kinh Dịch trong Y học cổ truyền — Kiều Xuân Dũng',
      'Biển Thước Nạn Kinh (Hoàng Đế Bát Thập Nhất Nạn Kinh)',
      'Đồ Hình Giải Thích Hoàng Đế Nội Kinh',
    ],
    tags: ['Kinh Dịch', 'Nạn Kinh', 'Bát quái', 'Nội Kinh', 'Mệnh môn', 'Tủ sách Y Học'],
    summary: 'Kết nối triết lý Dịch học ("Y dịch đồng nguyên") với học thuyết Âm Dương, Hà Đồ – Lạc Thư, Chu dịch Khảm–Ly (Thủy–Hỏa) và 5 đóng góp bất hủ của Biển Thước Nạn Kinh.',
    sections: [
      {
        heading: '1. Y Dịch Đồng Nguyên — Tư duy biến dịch của người thầy thuốc',
        paragraphs: [
          'Cổ nhân dạy: "Bất tri Dịch, bất túc dĩ ngôn thái y" (Không hiểu sự biến dịch của âm dương thì chưa đủ tư cách làm đại y). Kinh Dịch (theo sách của Kiều Xuân Dũng) soi sáng 3 trụ cột trong y lý:',
        ],
        bullets: [
          'Quẻ Khảm (☵ — Thủy ở trong dương, tương ứng Thận) & Quẻ Ly (☲ — Hỏa ở trong âm, tương ứng Tâm): nền tảng cho lý luận "Thủy Hỏa ký tế" (Tâm thận tương giao → ngủ ngon, tinh thần sáng suốt) và "Thủy Hỏa vị tế" (mất ngủ, hồi hộp, bốc hỏa)!',
          'Thái cực → Lưỡng nghi (Âm/Dương) → Tứ tượng (Thiếu dương, Thái dương, Thiếu âm, Thái âm) → Bát quái: tương ứng quy luật tiêu trưởng ngày đêm, 4 mùa và 6 kinh (Thương hàn).',
          'Hà Đồ sinh Ngũ hành & Lạc Thư cửu cung: giúp nắm quy luật điều khí trung cung (Tỳ Vị thuộc Thổ) và khí hóa thăng giáng của Lục khí.',
        ],
      },
      {
        heading: '2. Năm đóng góp vượt thời đại của Biển Thước Nạn Kinh (81 nạn)',
        bullets: [
          '1. Độc thủ thốn khẩu (Nạn 1): Chuẩn hóa việc xem mạch tại duy nhất cổ tay (động mạch quay, chia Thốn – Quan – Xích) thay vì 9 vùng mạch phức tạp thời Nội Kinh.',
          '2. Phân biệt Thận trái (Thận thủy) – Thận phải (Mệnh môn hỏa) (Nạn 36, 39): Khai mở nền tảng phái Ôn bổ của Trương Cảnh Nhạc & Hải Thượng Lãn Ông.',
          '3. Nguyên khí & Tam tiêu (Nạn 66): Nêu rõ Nguyên khí phát nguồn từ gian động khí giữa hai thận, đi qua Tam tiêu đến 12 kinh mạch (chú trọng các Nguyên huyệt!).',
          '4. Bát hội huyệt (Nạn 45): Khí hội Đản trung (CV17), Huyết hội Cách du (BL17), Cân hội Dương lăng tuyền (GB34), Cốt hội Đại trữ (BL11), Phủ hội Trung quản (CV12)...',
          '5. Ngũ du bổ tả theo Ngũ hành (Nạn 69): "Hư bổ mẹ, thực tả con" (Hư tắc bổ kỳ mẫu, thực tắc tả kỳ tử).',
        ],
      },
    ],
  },
  {
    id: 'yhct-trung-y-khai-luan-dong-y-toan-tap',
    title: 'Định hướng học Trung Y Học Khải Luận, Đông Y Toàn Tập & Tuệ Tĩnh Toàn Tập',
    subtitle: 'Lộ trình đọc trọn bộ đại thư Đông y có sẵn trong thư mục "Y Học" trên máy của bạn',
    track: 'classic',
    category: 'Y thư Kinh điển',
    level: 'Cơ bản',
    readMinutes: 12,
    sources: [
      'Trung Y Học Khải Luận (Quyển Thượng & Hạ) — HV Trung y Nam Kinh',
      'Đông Y Toàn Tập — Nguyễn Trung Hòa',
      'Tuệ Tĩnh Toàn Tập · Hải Thượng Y Tông Tâm Lĩnh',
    ],
    tags: ['Trung Y học Khải Luận', 'Đông Y Toàn Tập', 'Nguyễn Trung Hòa', 'Tuệ Tĩnh Toàn Tập', 'Lộ trình học'],
    summary: 'Bản đồ liên kết 4 bộ đại thư trụ cột giúp người tự học đi đúng thứ tự từ nhập môn Lý luận → Chẩn đoán → Phương dược → Bệnh học lâm sàng mà không bị ngợp.',
    sections: [
      {
        heading: '1. Cấu trúc cốt lõi của từng bộ sách trong tủ sách của bạn',
        table: {
          headers: ['Bộ sách', 'Trọng tâm chính', 'Nên đọc ở giai đoạn nào?'],
          rows: [
            ['Giáo trình Lý luận YHCT & Trung Y học Khải Luận (Q. Thượng)', 'Âm dương, Ngũ hành, Tạng tượng, Kinh lạc, Nguyên nhân bệnh, Tứ chẩn, Bát cương, Bát pháp.', 'Giai đoạn 1 (Nhập môn nền móng).'],
            ['Đồ Hình Giải Thích Hoàng Đế Nội Kinh → Tố Vấn & Linh Khu', 'Khai sáng triết lý sống, dưỡng sinh bốn mùa, kinh lạc & châm thuật (dùng bản Đồ hình trước cho dễ hình dung!).', 'Giai đoạn 1–2 (Đọc song song để thấm gốc rễ).'],
            ['Đông Y Toàn Tập (Nguyễn Trung Hòa — 8 phần)', 'Bách khoa tổng quan lịch sử Đông y, danh y, học thuyết cơ bản, bệnh học & trị liệu truyền thống Việt Nam – Trung Hoa.', 'Giai đoạn 2 (Mở rộng hệ thống & tra cứu).'],
            ['Biển Thước Nạn Kinh & Thương Hàn Luận', 'Chuyên sâu Mạch chẩn, Bát hội huyệt, Lục kinh biện chứng và mẫu mực Lý – Pháp – Phương – Dược.', 'Giai đoạn 3 (Nâng cao tư duy phương thang).'],
            ['Tuệ Tĩnh Toàn Tập & Hải Thượng Y Tông Tâm Lĩnh (Q. 1–2)', 'Kho tàng Nam dược (499 vị thuốc Nam, >3.800 phương), Y huấn cách ngôn, Lĩnh Nam bản thảo, Y dương/âm án.', 'Giai đoạn 3–4 (Việt hóa & rèn y đức!).'],
          ],
        },
      },
      {
        heading: '2. Lưu ý kiểm kê thư mục sách trên điện thoại của bạn',
        bullets: [
          'Phát hiện trùng lặp tiềm năng: Hai tệp "Đồ Hình Giải Thích Hoàng Đế Nội Kinh.pdf" (22,94 MB) và "PzSV8TRvZ6.pdf" (22,94 MB) có cùng ảnh bìa và dung lượng — bạn có thể giữ 1 bản để giải phóng bộ nhớ.',
          'Hai tệp "Tai_Lieu_Binh_Hanh_Cham.docx" (36,10 MB) và "TaiLieu_BinhHanhCham.pdf" (5,90 MB) là hai định dạng (Word & PDF) của cùng tài liệu Bình Hành Châm.',
          'Bộ Hoàng Đế Nội Kinh của bạn có nhiều phiên bản (toàn tập, Tố Vấn, Linh Khu, scan cổ, MOBI Q.1–2) — nên ưu tiên đọc "Đồ Hình Giải Thích" + "Tố Vấn" chữ rõ trước, còn bản scan cổ dùng đối chiếu nguyên văn.',
        ],
      },
    ],
  },
  {
    id: 'integrative-benh-hoc-cam-nang-noi-khoa-y6',
    title: 'Kết nối Bệnh học – Cẩm nang Chẩn trị Đông y & Lâm sàng Nội khoa Y6',
    subtitle: 'Phương pháp đọc song song sách Đông y lâm sàng và sách Nội khoa Y6 của bạn',
    track: 'integrative',
    category: 'Tích hợp Đông – Tây',
    level: 'Lâm sàng',
    readMinutes: 12,
    sources: [
      'Bệnh học và điều trị Đông Y — PGS.TS. Phan Quan Chí Hiếu',
      'Cẩm nang chẩn trị Đông y — Lê Văn Sửu',
      'Lâm sàng Nội khoa Y6 (YHHĐ)',
    ],
    tags: ['Lâm sàng Nội khoa Y6', 'Phan Quan Chí Hiếu', 'Cẩm nang chẩn trị', 'Lê Văn Sửu', 'Song chẩn'],
    summary: 'Quy trình 4 bước đọc song song tài liệu "Lâm sàng Nội khoa Y6" với "Bệnh học và điều trị Đông Y" & "Cẩm nang chẩn trị Đông y" để làm chủ tư duy song chẩn.',
    sections: [
      {
        heading: '1. Ba cuốn sách bổ trợ nhau như thế nào?',
        bullets: [
          'Lâm sàng Nội khoa Y6 (YHHĐ): Trang bị khung hỏi bệnh, biện luận cận lâm sàng, tiêu chuẩn chẩn đoán xác định, phân tầng nguy cơ & phát hiện sớm cấp cứu/biến chứng.',
          'Bệnh học và điều trị Đông Y (PGS.TS. Phan Quan Chí Hiếu): Cầu nối chuẩn mực giữa bệnh danh hiện đại và phân thể YHCT theo chương trình đào tạo Đại học Y Dược.',
          'Cẩm nang chẩn trị Đông y (Lê Văn Sửu): Sổ tay tra cứu nhanh pháp trị, phương thang, gia giảm & kinh nghiệm thực tiễn lâm sàng.',
        ],
      },
      {
        heading: '2. Quy trình 4 bước tự luyện ca bệnh từ 3 cuốn sách',
        bullets: [
          'Bước 1 (Nội khoa Y6): Xác định chẩn đoán sơ bộ YHHĐ, cận lâm sàng cần làm, và loại trừ ngay dấu hiệu cờ đỏ!',
          'Bước 2 (Chẩn đoán phân biệt Chứng trạng / Chứng hậu): Thu thập Tứ chẩn → xác định Bát cương & Tạng phủ bị bệnh.',
          'Bước 3 (Cẩm nang chẩn trị & Bệnh học Đông Y): Chọn pháp trị, bài thuốc/huyệt đạo tương ứng (VD: Độc hoạt ký sinh thang, Tiêu dao tán, Lục vị địa hoàng hoàn...).',
          'Bước 4 (Kiểm tra an toàn): Đưa danh sách thuốc Tây + vị thuốc Đông y vào mục "Tương tác thuốc" của ứng dụng Y Học Song Hành (đặc biệt Warfarin, Cam thảo, Ma hoàng, Phụ tử, thai kỳ!).',
        ],
        callout: {
          kind: 'key',
          title: 'Cách đưa nguyên văn chương sách từ điện thoại vào ứng dụng',
          body: 'Vì các tệp PDF/DOCX/MOBI nặng (>600 MB) đang nằm cục bộ trong bộ nhớ điện thoại của bạn, app hiện đã tích hợp đầy đủ danh mục, khung tổng hợp và kiến thức cốt lõi của cả 20+ đầu sách để tra cứu & hỏi Thầy Minh Y ngay. Nếu muốn nạp thêm nguyên văn một chương cụ thể, bạn chỉ cần xuất phần văn bản sang .txt/.md rồi bấm "Thêm / Nhập tài liệu" ở mục Thư viện tài liệu (hoặc gửi từng tệp nhỏ vào khung chat để tôi biên tập thẳng vào app)!',
        },
      },
    ],
  },
];
