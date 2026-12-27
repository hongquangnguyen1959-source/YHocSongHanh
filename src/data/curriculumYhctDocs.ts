import { StudyDocument } from '../types';

export const CURRICULUM_YHCT_DOCS: StudyDocument[] = [
  {
    id: 'yhct-am-duong-ngu-hanh',
    title: 'Học thuyết Âm Dương & Ngũ Hành trong Y học cổ truyền',
    subtitle: 'Nền tảng triết học tự nhiên và tư duy biện chứng Đông y',
    track: 'yhct',
    category: 'Lý luận cơ bản',
    level: 'Cơ bản',
    readMinutes: 14,
    sources: ['Hoàng Đế Nội Kinh — Tố Vấn', 'Giáo trình YHCT — ĐH Y Hà Nội', 'Hải Thượng Y Tông Tâm Lĩnh'],
    tags: ['Âm Dương', 'Ngũ Hành', 'Tương sinh', 'Tương khắc', 'Nội Kinh'],
    summary: 'Giải thích có hệ thống 4 quy luật Âm Dương, quy luật Ngũ Hành (sinh–khắc–thừa–vũ), ứng dụng trong chẩn đoán, chọn vị thuốc và liên hệ cân bằng nội môi (homeostasis) của YHHĐ.',
    sections: [
      {
        heading: '1. Bốn quy luật cơ bản của Học thuyết Âm Dương',
        paragraphs: [
          'Trong Hoàng Đế Nội Kinh (Tố Vấn — Âm Dương Ứng Tượng Đại Luận), vạn vật và cơ thể con người đều tồn tại hai mặt đối lập nhưng thống nhất là Âm và Dương. Dương mang tính động, nóng, sáng, đi lên, ra ngoài, hưng phấn; Âm mang tính tĩnh, lạnh, tối, đi xuống, vào trong, ức chế và tàng trữ.',
          'Khỏe mạnh là trạng thái "Âm bình dương bí, tinh thần nãi trị" (Âm ổn định, Dương kín đáo vững vàng). Bệnh tật phát sinh khi mất cân bằng âm dương (thiên thắng hoặc thiên suy).',
        ],
        table: {
          headers: ['Quy luật', 'Nội dung cốt lõi', 'Ví dụ lâm sàng YHCT'],
          rows: [
            ['Đối lập', 'Hai mặt kìm hãm và đối kháng lẫn nhau.', 'Nhiệt thuộc Dương đối lập Hàn thuộc Âm; hưng phấn đối lập ức chế.'],
            ['Hỗ căn', 'Nương tựa nhau cùng tồn tại ("cô âm bất sinh, độc dương bất trưởng").', 'Khí (Dương) thúc đẩy tạo Huyết (Âm); Huyết nuôi dưỡng làm gốc cho Khí.'],
            ['Tiêu trưởng', 'Khi mặt này tăng thì mặt kia giảm trong giới hạn sinh lý.', 'Ngày (Dương trưởng) ↔ Đêm (Âm trưởng); sốt cao (Dương thắng) làm hao tân dịch (Âm tiêu).'],
            ['Chuyển hóa', 'Đến cực điểm có thể biến sang mặt đối lập ("trùng âm tất dương, trùng dương tất âm").', 'Sốt cao kéo dài đột ngột tay chân lạnh giá, tụt HA (chân nhiệt giả hàn / choáng nhiễm khuẩn!).'],
          ],
        },
        callout: {
          kind: 'bridge',
          title: 'Góc nhìn đối chiếu YHHĐ',
          body: 'Tư duy Âm – Dương có sự tương đồng thú vị với cơ chế Cân bằng nội môi (Homeostasis): hệ giao cảm ↔ phó giao cảm, toan ↔ kiềm, đông máu ↔ tiêu sợi huyết, đồng hóa ↔ dị hóa, hormone đối kháng (Insulin ↔ Glucagon).',
        },
      },
      {
        heading: '2. Học thuyết Ngũ Hành & Ứng dụng Lâm sàng',
        paragraphs: [
          'Ngũ hành (Mộc – Hỏa – Thổ – Kim – Thủy) mô tả mối liên hệ hệ thống giữa năm tạng, năm phủ, khí hậu, cảm xúc và sinh hoạt. Sinh lý dựa vào Tương sinh (nuôi dưỡng) và Tương khắc (chế ước vừa phải). Bệnh lý xuất hiện khi Tương thừa (khắc quá mạnh) hoặc Tương vũ (bị khắc quay lại lấn át).',
        ],
        bullets: [
          'Bổ mẹ khi hư ("Hư tắc bổ kỳ mẫu"): Phế (Kim) hư mạn tính → kiện Tỳ (Thổ) ("Bồi thổ sinh kim"); Can (Mộc) huyết hư → tư bổ Thận (Thủy) ("Tư thủy hàm mộc").',
          'Tả con khi thực ("Thực tắc tả kỳ tử"): Can hỏa vượng gây mất ngủ đỏ mắt → thanh Tâm hỏa hoặc tả Đởm.',
          'Phòng bệnh truyền tạng ("Kiến can chi bệnh, tri can truyền tỳ, đương tiên thực tỳ"): Khi điều trị bệnh Can khí uất (Tiêu dao tán) luôn gia Bạch truật, Phục linh để giữ vững Tỳ vị!',
          'Khám tương tác Ngũ hành trực quan tại mục "Sơ đồ & Công cụ" của ứng dụng.',
        ],
        callout: {
          kind: 'classic',
          title: 'Kinh văn — Hoàng Đế Nội Kinh (Tố Vấn)',
          body: '“Pháp ư âm dương, hòa ư thuật số, ẩm thực hữu tiết, khởi cư hữu thường, bất vọng tác lao, cố năng hình dữ thần câu.” (Thuận theo âm dương, ăn uống điều độ, sinh hoạt đều đặn, không lao lực quá mức, mới giữ trọn hình và thần.)',
        },
      },
    ],
  },
  {
    id: 'yhct-tang-tuong-khi-huyet',
    title: 'Tạng Tượng · Khí – Huyết – Tân Dịch & Nguyên nhân gây bệnh',
    subtitle: 'Hiểu đúng ngũ tạng, lục phủ và sinh lý bệnh theo Đông y',
    track: 'yhct',
    category: 'Lý luận cơ bản',
    level: 'Cơ bản',
    readMinutes: 16,
    sources: ['Giáo trình YHCT — Học viện YDCT VN', 'Hoàng Đế Nội Kinh — Linh Khu'],
    tags: ['Tạng tượng', 'Khí huyết', 'Lục dâm', 'Thất tình', 'Đàm ẩm'],
    summary: 'Phân biệt rõ chức năng Ngũ tạng (Tâm–Can–Tỳ–Phế–Thận), mối liên hệ Tinh–Khí–Huyết–Tân dịch và 3 nhóm nguyên nhân gây bệnh: Ngoại nhân, Nội nhân, Bất nội ngoại nhân.',
    sections: [
      {
        heading: '1. Chức năng trụ cột của Ngũ tạng & Lục phủ',
        paragraphs: [
          'Lục ý quan trọng cho người học từ Tây y sang Đông y: Tạng trong YHCT là một ĐƠN VỊ CHỨC NĂNG sinh lý – bệnh lý tổng hợp chứ KHÔNG đồng nhất hoàn toàn về giải phẫu với cơ quan cùng tên của YHHĐ (ví dụ "Tỳ" gồm cả tiêu hóa, hấp thu, tạo huyết, điều hòa dịch và cơ nhục; "Thận" gồm cả sinh dục, nội tiết, tủy xương, phát triển và lọc nước).',
        ],
        table: {
          headers: ['Tạng (Phủ biểu lý)', 'Chức năng cốt lõi', 'Khiếu / Biểu hiện', 'Hội chứng hay gặp'],
          rows: [
            ['Tâm (Tiểu trường)', 'Chủ huyết mạch, chủ thần minh', 'Lưỡi / Mặt / Mồ hôi', 'Tâm khí hư, tâm huyết hư, tâm hỏa vượng, tâm huyết ứ'],
            ['Can (Đởm)', 'Chủ sơ tiết, tàng huyết', 'Mắt / Móng / Gân', 'Can khí uất, can dương thượng cang, can huyết hư, can phong'],
            ['Tỳ (Vị)', 'Chủ vận hóa thủy cốc & thủy thấp, thống nhiếp huyết', 'Miệng môi / Cơ nhục', 'Tỳ khí hư, tỳ dương hư, tỳ không nhiếp huyết, thấp khốn tỳ'],
            ['Phế (Đại trường)', 'Chủ khí, ty hô hấp, tuyên phát – túc giáng, thông điều thủy đạo', 'Mũi / Da lông', 'Phong hàn/nhiệt phạm phế, phế âm hư, phế khí hư'],
            ['Thận (Bàng quang)', 'Tàng tinh, chủ thủy, nạp khí, chủ cốt tủy', 'Tai – Nhị âm / Răng tóc', 'Thận âm hư, thận dương hư, thận tinh bất túc, thận không nạp khí'],
          ],
        },
      },
      {
        heading: '2. Khí – Huyết – Tân Dịch & Mối tương quan',
        bullets: [
          'Khí: Nguyên khí (tiên thiên, gốc Thận), Tông khí (Phế – Tâm ở ngực), Doanh khí (đi trong mạch nuôi dưỡng), Vệ khí (ngoài mạch, bảo vệ bì mao, đóng mở lỗ chân lông).',
          'Mối quan hệ vàng: "Khí vi huyết chi soái" (Khí hành thì huyết hành, khí sinh huyết, khí nhiếp huyết); "Huyết vi khí chi mẫu" (Huyết chở khí và nuôi dưỡng khí).',
          'Tân dịch: Tân trong lỏng (mồ hôi, nước bọt, nước mắt), Dịch đặc nhuận (dịch khớp, tủy não). Chảy máu nhiều tránh phát hãn mạnh ("đoạt huyết giả vô hãn").',
        ],
      },
      {
        heading: '3. Ba nhóm nguyên nhân gây bệnh',
        bullets: [
          'Ngoại nhân (Lục dâm): Phong (hay di chuyển, đứng đầu trăm bệnh), Hàn (ngưng trệ đau co rút), Thử (mùa hè, hao khí thương tân), Thấp (nặng nề, dính trệ, kéo dài), Táo (khô rát phế), Hỏa/Nhiệt (bốc lên, đỏ nóng, động huyết).',
          'Nội nhân (Thất tình): Nộ thương Can (giận), Hỷ thương Tâm (mừng thái quá), Tư thương Tỳ (lo nghĩ), Bi/Ưu thương Phế (buồn sầu), Khủng/Kinh thương Thận (sợ hãi).',
          'Bất nội ngoại nhân: Ăn uống thất điều, lao lực/nhàn dật quá độ, phòng dục quá mức, chấn thương, côn trùng/dịch lệ.',
          'Sản phẩm bệnh lý thứ phát (vừa là hậu quả vừa là nguyên nhân mới): Đàm ẩm ("quái bệnh đa tác đàm") và Ứ huyết (đau cố định như kim châm, tăng về đêm, lưỡi tím).',
        ],
      },
    ],
  },
  {
    id: 'yhct-tu-chan-bat-cuong',
    title: 'Tứ Chẩn & Bát Cương Biện Chứng Thực Hành',
    subtitle: 'Từ Vọng – Văn – Vấn – Thiết đến định vị Biểu – Lý – Hàn – Nhiệt – Hư – Thực',
    track: 'yhct',
    category: 'Chẩn đoán học',
    level: 'Trung cấp',
    readMinutes: 18,
    sources: ['Cảnh Nhạc Toàn Thư', 'Tứ Chẩn Y Học Cổ Truyền — ĐH YD TP.HCM', 'Bộ Y tế VN'],
    tags: ['Tứ chẩn', 'Bát cương', 'Thiệt chẩn', 'Mạch chẩn', 'Biện chứng'],
    summary: 'Hướng dẫn thực hành 4 bước khám Đông y, ca quyết Thập vấn, cách khám lưỡi (Thiệt chẩn), khám mạch thốn khẩu và quy tắc phân biệt các thể bệnh dễ nhầm lẫn.',
    sections: [
      {
        heading: '1. Tứ chẩn — Bốn kỹ năng thu thập chứng cứ',
        bullets: [
          'Vọng chẩn (Nhìn): Quan trọng nhất là Vọng Thần (đắc thần ánh mắt sáng linh hoạt vs thất thần lờ đờ), Sắc (ngũ sắc mặt), Hình thái và THIỆT CHẨN (chất lưỡi phản ánh tạng phủ/chính khí, rêu lưỡi phản ánh vị khí/tà khí).',
          'Văn chẩn (Nghe & Ngửi): Giọng nói lớn (thực) vs nhỏ yếu (hư), tiếng ho khàn/đờm, mùi hơi thở hôi (vị nhiệt), mùi phân nước tiểu.',
          'Vấn chẩn (Hỏi — Thập vấn ca quyết): (1) Hàn nhiệt, (2) Mồ hôi, (3) Đầu thân, (4) Đại tiểu tiện, (5) Ăn uống, (6) Ngực bụng, (7) Tai mắt, (8) Khát nước, (9) Bệnh cũ & thuốc đang dùng (bắt buộc hỏi cả THUỐC TÂY!), (10) Nguyên nhân & kinh nguyệt (ở nữ).',
          'Thiết chẩn (Sờ & Xem mạch): Đặt 3 ngón Thốn – Quan – Xích tại động mạch quay cổ tay với 3 lực Phù (nhẹ), Trung (vừa), Trầm (mạnh). Luôn khám kèm sờ vùng đau, nhiệt độ tay chân, bụng.',
        ],
        callout: {
          kind: 'key',
          title: 'Mẹo nhớ kinh điển',
          body: 'Đừng bao giờ tách rời "Tứ chẩn hợp tham" (kết hợp cả 4 bước). Ví dụ mạch sác nhưng lưỡi nhạt và tay chân lạnh → có thể là giả nhiệt hoặc khí huyết hư, chớ vội dùng thuốc đại hàn!',
        },
      },
      {
        heading: '2. Bát cương biện chứng — La bàn định hướng pháp trị',
        table: {
          headers: ['Cặp cương lĩnh', 'Đặc điểm vế Dương / Nặng', 'Đặc điểm vế Âm / Nhẹ', 'Nguyên tắc trị'],
          rows: [
            ['Biểu – Lý', 'Biểu: bệnh nông (da lông, kinh lạc), mới mắc, sợ gió lạnh, mạch phù.', 'Lý: bệnh sâu (tạng phủ), kéo dài, mạch trầm.', 'Biểu giải biểu; Lý hòa giải/thanh/ôn/hạ/bổ.'],
            ['Hàn – Nhiệt', 'Nhiệt: sốt, khát, mặt đỏ, tiểu đỏ, táo, lưỡi đỏ rêu vàng, mạch sác.', 'Hàn: sợ lạnh, thích ấm, không khát, tiểu trong, lưỡi nhạt, mạch trì.', 'Nhiệt tắc hàn chi; Hàn tắc nhiệt chi.'],
            ['Hư – Thực', 'Thực: chính khí còn mạnh, tà thịnh, đau cự án, tiếng to, mạch hữu lực.', 'Hư: chính khí suy, mệt mỏi, đau thiện án, tiếng nhỏ, mạch vô lực.', 'Hư tắc bổ chi; Thực tắc tả chi.'],
            ['Âm – Dương', 'Dương chứng: Lý/Thực/Nhiệt (hoặc Biểu/Thực/Nhiệt) năng động.', 'Âm chứng: Lý/Hư/Hàn trầm tĩnh suy nhược.', 'Tóm tắt toàn cục cân bằng.'],
          ],
        },
      },
      {
        heading: '3. Phân biệt Chân hàn giả nhiệt vs Chân nhiệt giả hàn',
        paragraphs: [
          'Đây là cạm bẫy lâm sàng lớn nhất: trong sốc nhiễm khuẩn nặng (chân nhiệt giả hàn), nhiệt độc uất ở trong làm mạch ngoại vi co lại → tay chân lạnh giá, nhưng bệnh nhân vẫn khát nước lạnh, bồn chồn, tiểu đỏ, rêu lưỡi vàng khô, bụng đau cự án! Luôn đối chiếu sinh hiệu YHHĐ (nhiệt độ trung tâm, HA, SpO₂, lactat) để tránh bỏ sót sốc!',
        ],
      },
    ],
  },
  {
    id: 'yhct-duoc-ly-bao-che',
    title: 'Dược học cổ truyền: Tứ khí, Ngũ vị, Thất tình hòa hợp & Bào chế',
    subtitle: 'Hiểu sâu tính dược và an toàn phối ngũ Nam – Bắc dược',
    track: 'yhct',
    category: 'Dược & Phương tễ',
    level: 'Trung cấp',
    readMinutes: 15,
    sources: ['Thần Nông Bản Thảo Kinh', 'Tài liệu Dược học cổ truyền — ĐH Dược Hà Nội', 'Dược điển Việt Nam V'],
    tags: ['Tứ khí', 'Ngũ vị', 'Bào chế', 'Thập bát phản', 'Cách sắc thuốc'],
    summary: 'Tổng quan quy luật tính vị quy kinh, 7 quan hệ phối ngũ (Thất tình hòa hợp), nguyên tắc sắc thuốc chuẩn (tiên tiễn, hậu hạ, bao tiễn) và kiểm soát độc tính dược liệu.',
    sections: [
      {
        heading: '1. Tứ khí – Ngũ vị – Thăng Giáng Phù Trầm',
        table: {
          headers: ['Ngũ vị', 'Tác dụng chính', 'Quy kinh', 'Ví dụ điển hình'],
          rows: [
            ['Cay (Tân)', 'Phát tán, hành khí, hoạt huyết', 'Phế', 'Quế chi, Sinh khương, Xuyên khung'],
            ['Ngọt (Cam)', 'Bổ ích, hòa trung, hoãn cấp giải độc', 'Tỳ', 'Hoàng kỳ, Cam thảo, Nhân sâm'],
            ['Chua / Chát (Toan / Sáp)', 'Thu liễm, cố sáp (cầm mồ hôi, tiêu chảy, di tinh)', 'Can', 'Bạch thược, Ngũ vị tử, Sơn thù'],
            ['Đắng (Khổ)', 'Thanh tả (hạ hỏa), táo thấp, giáng nghịch', 'Tâm', 'Hoàng liên, Hoàng bá, Hạnh nhân'],
            ['Mặn (Hàm)', 'Nhuyễn kiên (làm mềm khối cứng), nhuận hạ', 'Thận', 'Hải tảo, Mang tiêu, Mẫu lệ'],
          ],
        },
        paragraphs: [
          'Tứ khí gồm Hàn, Lương (mát — trị nhiệt chứng) và Ôn, Nhiệt (ấm nóng — trị hàn chứng), cùng nhóm Bình (điều hòa). Khuynh hướng vận động: Thăng – Phù (lên trên, ra ngoài: thuốc giải biểu, thăng dương) và Giáng – Trầm (đi xuống, vào trong: thuốc tả hạ, bình suyễn, an thần).',
        ],
      },
      {
        heading: '2. Thất tình hòa hợp trong phối ngũ',
        bullets: [
          'Đơn hành: dùng 1 vị đơn độc (VD: Độc sâm thang).',
          'Tương tu: 2 vị cùng tính năng tăng lực rõ (Kim ngân + Liên kiều; Ma hoàng + Quế chi).',
          'Tương sứ: vị phụ trợ làm tăng hiệu lực vị chính (Hoàng kỳ + Phục linh lợi thủy).',
          'Tương úy / Tương sát: vị này giảm hoặc khử độc tính vị kia (Bán hạ úy Sinh khương; Sinh khương sát Bán hạ!).',
          'Tương ố: vị này làm giảm hiệu quả vị kia (Nhân sâm ố Lai phục tử/củ cải).',
          'Tương phản: sinh độc tính/phản ứng bất lợi mạnh (Thập bát phản — xem bảng chi tiết ở mục YHCT!).',
        ],
      },
      {
        heading: '3. Kỹ thuật sắc thuốc thang chuẩn lâm sàng',
        bullets: [
          'Sắc trước (Tiên tiễn — 20–60 phút trước): khoáng vật khó tan (Thạch cao, Mẫu lệ, Long cốt) hoặc vị CÓ ĐỘC cần giải độc kỹ (Phụ tử chế 45–60 phút đến khi hết tê lưỡi!).',
          'Cho vào sau (Hậu hạ — 5–10 phút cuối): vị nhiều tinh dầu dễ bay hơi (Bạc hà, Tía tô, Hoắc hương, Sa nhân, Đại hoàng nếu muốn xổ mạnh).',
          'Gói vải (Bao tiễn): vị có lông mịn gây ngứa họng hoặc nhớt/bột mịn (Toàn phúc hoa, Xa tiền tử, Hoạt thạch).',
          'Sắc riêng / Hãm nóng (Đơn tiễn): dược liệu quý đắt tiền tránh bã khác hút mất (Nhân sâm).',
          'Nước sắc: thường dùng 2 nước, gộp lại chia 2 lần uống ấm (cách thuốc Tây tối thiểu 1,5–2 giờ!).',
        ],
        callout: {
          kind: 'safety',
          title: 'Kiểm soát chất lượng & an toàn dược liệu',
          body: 'Không dùng thuốc bắc/thuốc nam ẩm mốc (độc tố aflatoxin gây ung thư gan!), lưu huỳnh xông quá ngưỡng, hoặc dược liệu trôi nổi nghi trộn corticoid/NSAIDs. Kiểm tra kỹ nguồn gốc dược liệu sạch GACP-WHO!',
        },
      },
    ],
  },
  {
    id: 'yhct-nam-duoc-tue-tinh-hai-thuong',
    title: 'Tinh hoa Y học Việt Nam: Tuệ Tĩnh & Hải Thượng Lãn Ông',
    subtitle: 'Nam dược trị Nam nhân, Y huấn cách ngôn và nghệ thuật Y dương/âm án',
    track: 'classic',
    category: 'Y thư Kinh điển',
    level: 'Cơ bản',
    readMinutes: 12,
    sources: ['Nam Dược Thần Hiệu', 'Hải Thượng Y Tông Tâm Lĩnh', 'Y Huấn Cách Ngôn'],
    tags: ['Tuệ Tĩnh', 'Hải Thượng Lãn Ông', 'Nam dược', 'Y đức'],
    summary: 'Tóm lược di sản tư tưởng, y đức và kinh nghiệm dùng Nam dược của hai đại danh y Việt Nam — kim chỉ nam cho mọi người học và hành nghề Đông – Tây y tại Việt Nam.',
    sections: [
      {
        heading: '1. Thiền sư Tuệ Tĩnh (Nguyễn Bá Tĩnh, thế kỷ XIV)',
        paragraphs: [
          'Được tôn vinh là ông tổ ngành thuốc Nam, Tuệ Tĩnh để lại hai bộ sách lớn: Nam Dược Thần Hiệu (499 vị thuốc Nam, hơn 3.800 phương trị 184 chứng) và Hồng Nghĩa Giác Tư Y Thư (thơ Nôm thuốc Nam dễ học).',
          'Chủ trương "Nam dược trị Nam nhân" khẳng định cây thuốc bản địa phù hợp với thổ nhưỡng, khí hậu nóng ẩm và thể chất người Việt, đồng thời rẻ tiền, dễ tiếp cận cho đại chúng.',
        ],
        callout: {
          kind: 'classic',
          title: 'Câu quyết dưỡng sinh của Tuệ Tĩnh',
          body: '“Bế tinh, dưỡng khí, tồn thần / Thanh tâm, quả dục, thủ chân, luyện hình.” (Giữ tinh, nuôi khí, giữ thần; làm sạch lòng, bớt ham muốn thái quá, giữ điều chân chính và rèn luyện thân thể.)',
        },
      },
      {
        heading: '2. Hải Thượng Lãn Ông Lê Hữu Trác (1720–1791)',
        paragraphs: [
          'Bộ Hải Thượng Y Tông Tâm Lĩnh đồ sộ gồm 28 tập, 66 quyển — đỉnh cao học thuật y học cổ truyền Việt Nam, dung hợp sâu sắc Nội Kinh, học phái ôn bổ (Trương Cảnh Nhạc) và sáng tạo Nam dược (Lĩnh Nam bản thảo).',
        ],
        bullets: [
          'Y huấn cách ngôn (9 điều răn về y đức): Học rộng, thương người nghèo, bình đẳng giàu nghèo, cẩn trọng khi kê đơn, đặt cứu người trên danh lợi.',
          'Huyền tẫn phát vi & Y hải cầu nguyên: Luận sâu về Thủy – Hỏa (Thận âm – Thận dương), Tiên thiên – Hậu thiên, vận dụng linh hoạt Bát vị – Lục vị.',
          'Y dương án & Y âm án: Dám ghi chép công khai cả những ca chữa khỏi LẪN những ca thất bại (Y âm án) để rút kinh nghiệm — tinh thần khoa học vượt thời đại, tương đương hội chẩn tử vong (M&M Conference) ngày nay!',
          'Vệ sinh yếu quyết: Dưỡng sinh toàn diện theo 4 mùa, ăn uống, khí công và tinh thần.',
        ],
      },
    ],
  },
  {
    id: 'yhct-luc-kinh-ve-khi-dinh-huyet',
    title: 'Hệ thống Biện chứng Kinh điển: Lục kinh (Thương hàn) & Vệ–Khí–Dinh–Huyết (Ôn bệnh)',
    subtitle: 'Phân tầng diễn tiến bệnh cấp tính theo Trương Trọng Cảnh và Diệp Thiên Sĩ',
    track: 'classic',
    category: 'Y thư Kinh điển',
    level: 'Lâm sàng',
    readMinutes: 15,
    sources: ['Thương Hàn Luận', 'Ôn Bệnh Điều Biện', 'Tài liệu Học viện YDCT VN'],
    tags: ['Lục kinh', 'Ôn bệnh', 'Thương hàn', 'Tam tiêu'],
    summary: 'Khung so sánh giữa Thương Hàn (bệnh ngoại cảm phong hàn theo 6 kinh) và Ôn Bệnh (bệnh sốt nhiệt truyền nhiễm theo 4 tầng Vệ–Khí–Dinh–Huyết), giúp ứng dụng linh hoạt bài thuốc cổ phương.',
    sections: [
      {
        heading: '1. Lục kinh biện chứng (Thương Hàn Luận)',
        table: {
          headers: ['Kinh', 'Vị trí & Tính chất', 'Triệu chứng đại biểu', 'Phương thang tiêu biểu'],
          rows: [
            ['Thái dương', 'Biểu (cửa ngõ)', 'Sợ lạnh, sốt, đau đầu cứng gáy, mạch phù', 'Quế chi thang (biểu hư) / Ma hoàng thang (biểu thực)'],
            ['Dương minh', 'Lý thực nhiệt', 'Tứ đại chứng (nhiệt, hãn, khát, mạch hồng) hoặc táo bón đầy bụng', 'Bạch hổ thang (kinh) / Thừa khí thang (phủ)'],
            ['Thiếu dương', 'Bán biểu bán lý', 'Hàn nhiệt vãng lai, ngực sườn đầy, đắng miệng, buồn nôn, mạch huyền', 'Tiểu sài hồ thang'],
            ['Thái âm', 'Lý hư hàn (Tỳ)', 'Đầy bụng, nôn, tiêu chảy phân lỏng, không khát', 'Lý trung hoàn'],
            ['Thiếu âm', 'Tâm Thận suy (nguy kịch!)', 'Ngủ li bì, tay chân lạnh, mạch vi tế (hàn hóa)', 'Tứ nghịch thang (ôn dương) / Hoàng liên a giao thang (nhiệt hóa)'],
            ['Quyết âm', 'Hàn nhiệt thác tạp (Can)', 'Trên nóng dưới lạnh, giun/nôn ọe, đau bụng', 'Ô mai hoàn'],
          ],
        },
      },
      {
        heading: '2. Biện chứng Vệ – Khí – Dinh – Huyết (Ôn bệnh — Diệp Thiên Sĩ)',
        bullets: [
          'Vệ phận (Biểu nhẹ): sốt, hơi sợ gió lạnh, đau họng, rìa lưỡi đỏ → Tân lương giải biểu (Ngân kiều tán, Tang cúc ẩm).',
          'Khí phận (Lý thực nhiệt): sốt cao, mồ hôi nhiều, khát nước lạnh, rêu vàng khô → Thanh khí sinh tân (Bạch hổ thang).',
          'Dinh phận (Sâu hơn): sốt cao tăng về đêm, bồn chồn mê sảng nhẹ, lưỡi đỏ sẫm ít rêu → Thanh dinh thấu nhiệt (Thanh dinh thang).',
          'Huyết phận (Nặng nhất): xuất huyết (chảy máu cam, ban tím, tiểu/tiêu máu), co giật hôn mê, lưỡi tím sẫm → Lương huyết tán huyết (Tê giác địa hoàng thang — nay thay Thủy ngưu giác).',
        ],
        callout: {
          kind: 'safety',
          title: 'Cảnh giác cấp cứu truyền nhiễm hiện đại',
          body: 'Triệu chứng tầng Dinh – Huyết của Ôn bệnh tương ứng lâm sàng với sốt xuất huyết nặng, nhiễm khuẩn huyết, viêm màng não, sốc nhiễm trùng! BẮT BUỘC điều trị hồi sức nội khoa cấp cứu YHHĐ (xét nghiệm, kháng sinh sớm, truyền dịch, theo dõi Hct/tiểu cầu).',
        },
      },
    ],
  },
  {
    id: 'yhct-cham-cuu-an-toan',
    title: 'Nguyên lý Kinh lạc, Huyệt đặc hiệu & An toàn Châm cứu',
    subtitle: 'Cách lấy thốn đồng thân, nhóm huyệt cốt lõi và phòng tai biến thủ thuật',
    track: 'yhct',
    category: 'Châm cứu học',
    level: 'Trung cấp',
    readMinutes: 13,
    sources: ['Châm Cứu Đại Thành', 'Quy trình kỹ thuật YHCT — Bộ Y tế', 'WHO Standard Acupuncture Locations'],
    tags: ['Kinh lạc', 'Thốn', 'Ngũ du huyệt', 'An toàn châm cứu', 'Tràn khí màng phổi'],
    summary: 'Hướng dẫn quy đổi "Thốn đồng thân", các nhóm huyệt đặc hiệu (Nguyên, Lạc, Bối du, Mộ, Tứ tổng) và checklist an toàn bắt buộc để tránh tràn khí màng phổi, ngất kim và lây nhiễm.',
    sections: [
      {
        heading: '1. Cách đo "Thốn đồng thân" (chính xác theo cơ thể bệnh nhân!)',
        bullets: [
          '1 thốn: Bề rộng khớp liên đốt giữa ngón tay cái (hoặc chiều dài đốt giữa ngón tay giữa khi cong).',
          '1,5 thốn: Bề rộng ngón trỏ + ngón giữa khép sát tại khớp gian đốt gần.',
          '3 thốn (Nhất phu pháp): Bề rộng 4 ngón tay (trỏ, giữa, nhẫn, út) khép sát tại khớp gian đốt gần ngón giữa.',
          'Cốt độ phân thốn: VD từ rốn đến mũi ức = 8 thốn (Trung quản CV12 ở giữa = 4 thốn); từ rốn đến bờ trên xương mu = 5 thốn (Quan nguyên CV4 dưới rốn 3 thốn).',
        ],
      },
      {
        heading: '2. Nhóm huyệt đặc hiệu dễ áp dụng trên lâm sàng',
        table: {
          headers: ['Nhóm huyệt', 'Nguyên lý phối hợp', 'Ví dụ thực hành'],
          rows: [
            ['Tứ tổng huyệt', '4 huyệt chủ chốt cho 4 vùng cơ thể', 'Bụng ST36 · Lưng BL40 · Đầu gáy LU7 · Mặt miệng LI4'],
            ['Du – Mộ phối huyệt', 'Bối du (lưng — Dương) + Mộ (ngực bụng — Âm) tăng hiệu quả bệnh tạng phủ', 'Vị: Vị du (BL21) + Trung quản (CV12); Phế: Phế du (BL13) + Trung phủ (LU1)'],
            ['Nguyên – Lạc phối huyệt', 'Chữa bệnh cả hai kinh biểu – lý', 'Hợp cốc (LI4) + Liệt khuyết (LU7); Thái xung (LR3) + Quang minh (GB37)'],
            ['Bát hội huyệt', '8 huyệt hội của Tạng, Phủ, Khí, Huyết, Cân, Mạch, Cốt, Tủy', 'Khí hội CV17 · Huyết hội BL17 · Cân hội GB34 · Cốt hội BL11 · Phủ hội CV12'],
          ],
        },
      },
      {
        heading: '3. Checklist 5 An toàn vàng trong châm cứu',
        bullets: [
          'Vô khuẩn tuyệt đối: CHỈ dùng kim vô khuẩn dùng 1 lần, sát khuẩn cồn 70° vùng da, rửa tay sạch.',
          'Phòng TRÀN KHÍ MÀNG PHỔI: Vùng lưng trên (BL13–BL18), vai (GB21), ngực sườn — KHÔNG châm thẳng sâu!',
          'Phòng chảy máu: Hỏi kỹ tiền sử dùng Warfarin/DOAC/Aspirin/giảm tiểu cầu (Dengue!) trước khi châm.',
          'Thai kỳ: Tránh Hợp cốc (LI4), Tam âm giao (SP6), Kiên tỉnh (GB21), Chí âm (BL67) và huyệt bụng dưới/thắt lưng sâu.',
          'Xử trí vựng châm (ngất khi châm): Rút hết kim ngay, cho nằm đầu thấp chân cao, nới lỏng áo, giữ ấm, bấm Nhân trung/Nội quan, uống nước ấm/đường (nếu tỉnh); đánh giá dấu hiệu sinh tồn!',
        ],
      },
    ],
  },
];
