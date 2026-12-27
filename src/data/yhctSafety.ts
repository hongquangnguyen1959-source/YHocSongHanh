export const THAP_BAT_PHAN = [
  {
    base: 'Cam thảo',
    conflicts: ['Cam toại', 'Đại kích', 'Hải tảo', 'Nguyên hoa'],
    verse: 'Bản thảo minh ngôn thập bát phản — Tảo, kích, toại, hoa câu chiến thảo.',
    note: 'Cấm phối cùng bài thuốc thông thường vì có thể làm tăng độc tính kích ứng mạnh (trừ một số phương chuyên biệt rất hiếm do danh y kiểm soát).',
  },
  {
    base: 'Ô đầu (Phụ tử, Xuyên ô, Thảo ô)',
    conflicts: ['Bán hạ', 'Qua lâu', 'Bối mẫu', 'Bạch liễm', 'Bạch cập'],
    verse: 'Bán, lâu, bối, liễm, cập công ô.',
    note: 'Tương tác nguy hiểm trên độc tính tim mạch/thần kinh (aconitine) và kích ứng.',
  },
  {
    base: 'Lê lô',
    conflicts: ['Nhân sâm', 'Sa sâm', 'Đan sâm', 'Huyền sâm', 'Khổ sâm', 'Tế tân', 'Bạch thược / Xích thược'],
    verse: 'Sâm, tân, thược dược bạn lê lô.',
    note: 'Lê lô bản thân có độc gây nôn mạnh và hạ huyết áp, kỵ nhóm Sâm, Tế tân và Thược dược.',
  },
];

export const THAP_CUU_UY = [
  { a: 'Lưu hoàng', b: 'Phác tiêu' },
  { a: 'Thủy ngân', b: 'Phê sương (thạch tín)' },
  { a: 'Lang độc', b: 'Mật đà tăng' },
  { a: 'Ba đậu', b: 'Khiên ngưu' },
  { a: 'Đinh hương', b: 'Uất kim' },
  { a: 'Nha tiêu', b: 'Tam lăng' },
  { a: 'Xuyên ô, Thảo ô', b: 'Tê giác' },
  { a: 'Nhân sâm', b: 'Ngũ linh chi' },
  { a: 'Quan quế (Nhục quế)', b: 'Xích thạch chi' },
];

export interface PulseItem {
  name: string;
  group: 'Biểu–Lý' | 'Nhanh–Chậm' | 'Hư–Thực' | 'Hình thái đặc trưng';
  feel: string;
  meaning: string;
  westNote: string;
}

export const KEY_PULSES: PulseItem[] = [
  { name: 'Phù (Nổi)', group: 'Biểu–Lý', feel: 'Đặt tay nhẹ thấy rõ ngay, ấn mạnh giảm đi.', meaning: 'Biểu chứng (ngoại cảm); phù không lực là hư chứng.', westNote: 'Gặp khi sốt khởi phát, giãn mạch ngoại vi, giao cảm tăng nhẹ.' },
  { name: 'Trầm (Chìm)', group: 'Biểu–Lý', feel: 'Đặt nhẹ không thấy, ấn sâu sát xương mới rõ.', meaning: 'Lý chứng (bệnh ở sâu); trầm có lực là lý thực, trầm yếu là lý hư.', westNote: 'Có thể gặp khi co mạch, tụt nhẹ huyết áp, người béo thành da dày.' },
  { name: 'Trì (Chậm)', group: 'Nhanh–Chậm', feel: 'Dưới 4 lần đập mỗi nhịp thở (< 60 nhịp/phút).', meaning: 'Hàn chứng; trì có lực là hàn thực, trì yếu là dương hư.', westNote: 'Nhịp chậm xoang (vận động viên, suy giáp, thuốc chẹn beta, block AV).' },
  { name: 'Sác (Nhanh)', group: 'Nhanh–Chậm', feel: 'Trên 5 lần đập mỗi nhịp thở (> 90 nhịp/phút).', meaning: 'Nhiệt chứng; sác hữu lực là thực nhiệt, sác tế vô lực là âm hư nội nhiệt.', westNote: 'Sốt, nhiễm trùng, thiếu máu, cường giáp, lo âu, mất nước.' },
  { name: 'Hư (Yếu)', group: 'Hư–Thực', feel: 'Tam bộ mạch đi mềm yếu, ấn mạnh thấy trống rỗng.', meaning: 'Khí huyết lưỡng hư.', westNote: 'Huyết áp thấp, thiếu dịch hoặc cung lượng tim giảm.' },
  { name: 'Thực (Mạnh)', group: 'Hư–Thực', feel: 'Tam bộ đập mạnh, dài, dội đầy tay dù ấn nông hay sâu.', meaning: 'Thực chứng, tà khí thịnh mà chính khí còn mạnh.', westNote: 'Căng thẳng giao cảm, tăng huyết áp, viêm cấp tính.' },
  { name: 'Hoạt (Trơn)', group: 'Hình thái đặc trưng', feel: 'Đập tròn trơn tru như hạt châu lăn trên mâm.', meaning: 'Đàm ẩm, thực tích, thực nhiệt; sinh lý ở phụ nữ có thai.', westNote: 'Tăng thể tích tuần hoàn / cung lượng tim (thai kỳ, cường giáp nhẹ).' },
  { name: 'Sáp (Rít)', group: 'Hình thái đặc trưng', feel: 'Đi rít không đều, như dao cạo cật tre.', meaning: 'Khí trệ huyết ứ, tinh thương huyết thiếu.', westNote: 'Có thể phản ánh giảm tưới máu ngoại vi hoặc xơ vữa mạch.' },
  { name: 'Huyền (Căng)', group: 'Hình thái đặc trưng', feel: 'Căng thẳng dài như sờ vào dây đàn.', meaning: 'Can đởm bệnh, đau đớn, đàm ẩm.', westNote: 'Rất thường gặp ở bệnh nhân TĂNG HUYẾT ÁP / xơ cứng động mạch!' },
  { name: 'Khẩn (Gấp chặt)', group: 'Hình thái đặc trưng', feel: 'Căng và bật mạnh như dây thừng xoắn.', meaning: 'Hàn chứng, đau cấp, thực tà.', westNote: 'Co mạch mạnh do lạnh, cơn đau cấp dữ dội.' },
  { name: 'Tế (Nhỏ)', group: 'Hình thái đặc trưng', feel: 'Nhỏ mảnh như sợi chỉ nhưng vẫn rõ ràng liên tục.', meaning: 'Khí huyết đều hư, âm hư, thấp khốn.', westNote: 'Thiếu thể tích tuần hoàn, suy kiệt, hẹp van tim.' },
  { name: 'Hồng (Lớn mạnh)', group: 'Hình thái đặc trưng', feel: 'Đến mạnh ào ạt như sóng dâng, lui yếu hơn.', meaning: 'Khí phận đại nhiệt (thực nhiệt rất thịnh).', westNote: 'Mạch nảy mạnh gặp trong sốt cao, hở van động mạch chủ, cường giáp.' },
];

export const TONGUE_GUIDE = [
  { type: 'Chất lưỡi hồng nhạt, rêu trắng mỏng ẩm', color: '#E39A9A', coat: '#F5F2EB', meaning: 'Bình thường (khí huyết điều hòa, vị khí còn tốt).' },
  { type: 'Chất lưỡi nhợt, bệu, có vết hằn răng', color: '#E9C4C4', coat: '#EFECE3', meaning: 'Khí hư, Dương hư hoặc Tỳ hư thấp thịnh (thường kèm mệt mỏi, sợ lạnh, phù nhẹ).' },
  { type: 'Chất lưỡi đỏ tươi, rêu vàng khô', color: '#C84742', coat: '#E0BA5A', meaning: 'Thực nhiệt (tâm phế vị hỏa thịnh, sốt cao, táo bón, miệng khát).' },
  { type: 'Chất lưỡi đỏ sẫm, ít rêu hoặc bong rêu', color: '#A33131', coat: '#B54A46', meaning: 'Âm hư nội nhiệt hoặc nhiệt nhập dinh huyết (cần tư âm sinh tân).' },
  { type: 'Chất lưỡi tím sẫm, có điểm/ban ứ huyết', color: '#7D4E63', coat: '#DDD5C5', meaning: 'Huyết ứ (cân nhắc bệnh lý tim mạch, đau mạn tính, ứ trệ tuần hoàn).' },
  { type: 'Rêu lưỡi trắng dày nhớt', color: '#DC9A9A', coat: '#ECE8DB', meaning: 'Hàn thấp hoặc đàm ẩm tích trệ (rối loạn tiêu hóa, viêm dạ dày mạn, cảm lạnh ẩm).' },
];

export interface ElementData {
  id: 'moc' | 'hoa' | 'tho' | 'kim' | 'thuy';
  name: string;
  color: string;
  softBg: string;
  tang: string;
  phu: string;
  mua: string;
  huong: string;
  sac: string;
  vi: string;
  khi: string;
  tinhChi: string;
  chuThe: string;
  khaiKhieu: string;
  sinhRa: string;
  khacChe: string;
  clinicalTip: string;
}

export const NGU_HANH_DATA: ElementData[] = [
  {
    id: 'moc',
    name: 'Mộc',
    color: '#2F6E4E',
    softBg: '#E4F0E9',
    tang: 'Can',
    phu: 'Đởm',
    mua: 'Xuân',
    huong: 'Đông',
    sac: 'Xanh',
    vi: 'Chua',
    khi: 'Phong',
    tinhChi: 'Giận (Nộ)',
    chuThe: 'Cân (gân), móng tay chân',
    khaiKhieu: 'Mắt',
    sinhRa: 'Hỏa (Mộc sinh Hỏa)',
    khacChe: 'Thổ (Mộc khắc Thổ)',
    clinicalTip: 'Can giận hại Can khí, dễ thừa phạm Tỳ (Mộc thừa Thổ) → stress gây đau dạ dày, ợ chua, hội chứng ruột kích thích. Dưỡng Can mùa Xuân: ngủ trước 23h, tránh cáu gắt.',
  },
  {
    id: 'hoa',
    name: 'Hỏa',
    color: '#A9412C',
    softBg: '#F6E6E2',
    tang: 'Tâm',
    phu: 'Tiểu trường',
    mua: 'Hạ',
    huong: 'Nam',
    sac: 'Đỏ',
    vi: 'Đắng',
    khi: 'Thử / Nhiệt',
    tinhChi: 'Mừng (Hỷ)',
    chuThe: 'Mạch máu, mặt',
    khaiKhieu: 'Lưỡi',
    sinhRa: 'Thổ (Hỏa sinh Thổ)',
    khacChe: 'Kim (Hỏa khắc Kim)',
    clinicalTip: 'Tâm chủ thần minh và huyết mạch; nhiệt ở Tiểu trường hay biểu hiện tiểu nóng đỏ. Tâm thận bất giao gây mất ngủ, bồn chồn (Thủy không chế Hỏa).',
  },
  {
    id: 'tho',
    name: 'Thổ',
    color: '#A17226',
    softBg: '#F5EDE0',
    tang: 'Tỳ',
    phu: 'Vị',
    mua: 'Trưởng hạ',
    huong: 'Trung ương',
    sac: 'Vàng',
    vi: 'Ngọt',
    khi: 'Thấp',
    tinhChi: 'Lo nghĩ (Tư)',
    chuThe: 'Cơ nhục, tứ chi',
    khaiKhieu: 'Miệng, môi',
    sinhRa: 'Kim (Thổ sinh Kim)',
    khacChe: 'Thủy (Thổ khắc Thủy)',
    clinicalTip: 'Tỳ là gốc hậu thiên sinh khí huyết. "Bồi thổ sinh kim": khi Phế hư ho suyễn lâu ngày, nhiều khi phải kiện Tỳ để bổ Phế! Tránh ăn quá lạnh, ngọt béo gây thấp trệ.',
  },
  {
    id: 'kim',
    name: 'Kim',
    color: '#5A6D77',
    softBg: '#E9EEF1',
    tang: 'Phế',
    phu: 'Đại trường',
    mua: 'Thu',
    huong: 'Tây',
    sac: 'Trắng',
    vi: 'Cay',
    khi: 'Táo',
    tinhChi: 'Buồn (Bi / Ưu)',
    chuThe: 'Bì mao (da lông)',
    khaiKhieu: 'Mũi',
    sinhRa: 'Thủy (Kim sinh Thủy)',
    khacChe: 'Mộc (Kim khắc Mộc)',
    clinicalTip: 'Phế – Đại trường biểu lý: bệnh viêm phổi sốt cao hay kèm táo bón; ngược lại thông tiện giúp hạ phế nhiệt. Mùa Thu khí Táo dễ ho khan, nên dưỡng âm nhuận phế.',
  },
  {
    id: 'thuy',
    name: 'Thủy',
    color: '#234F73',
    softBg: '#E3ECF4',
    tang: 'Thận',
    phu: 'Bàng quang',
    mua: 'Đông',
    huong: 'Bắc',
    sac: 'Đen',
    vi: 'Mặn',
    khi: 'Hàn',
    tinhChi: 'Sợ (Khủng)',
    chuThe: 'Cốt tủy, răng, tóc',
    khaiKhieu: 'Tai, nhị âm',
    sinhRa: 'Mộc (Thủy sinh Mộc)',
    khacChe: 'Hỏa (Thủy khắc Hỏa)',
    clinicalTip: 'Thận là gốc tiên thiên. "Tư thủy hàm mộc": bồi Thận âm để nuôi Can âm (trị tăng HA, chóng mặt ù tai). Mùa Đông chú trọng giữ ấm eo lưng, bàn chân và ngủ sớm.',
  },
];

export interface MeridianHourItem {
  chi: string;
  range: string;
  startHour: number;
  endHour: number;
  meridian: string;
  code: string;
  element: 'Mộc' | 'Hỏa' | 'Thổ' | 'Kim' | 'Thủy';
  advice: string;
  clinical: string;
}

export const MERIDIAN_CLOCK: MeridianHourItem[] = [
  { chi: 'Tý', range: '23:00 – 01:00', startHour: 23, endHour: 1, meridian: 'Túc Thiếu Dương Đởm', code: 'GB', element: 'Mộc', advice: 'Ngủ sâu để Đởm khí sơ tiết, tái tạo mật và năng lượng.', clinical: 'Đau sỏi mật / mất ngủ giờ Tý thường liên quan Đởm nhiệt hoặc Can Đởm bất hòa.' },
  { chi: 'Sửu', range: '01:00 – 03:00', startHour: 1, endHour: 3, meridian: 'Túc Quyết Âm Can', code: 'LR', element: 'Mộc', advice: 'Giấc ngủ say giúp huyết quy về Can, lọc sạch chuyển hóa.', clinical: 'Hay tỉnh giấc 1–3h sáng, dễ cáu, đắng miệng → gợi ý Can hỏa vượng / Can huyết hư.' },
  { chi: 'Dần', range: '03:00 – 05:00', startHour: 3, endHour: 5, meridian: 'Thủ Thái Âm Phế', code: 'LU', element: 'Kim', advice: 'Giữ ấm ngực lưng, tránh gió lùa; Phế phân bố khí huyết toàn thân.', clinical: 'Cơn hen phế quản và ho đờm rất hay khởi phát về gần sáng (3–5h).' },
  { chi: 'Mão', range: '05:00 – 07:00', startHour: 5, endHour: 7, meridian: 'Thủ Dương Minh Đại Trường', code: 'LI', element: 'Kim', advice: 'Uống cốc nước ấm, tập đại tiện đều đặn mỗi sáng.', clinical: 'Phế – Đại trường biểu lý; thông tiện buổi sáng giúp đầu óc nhẹ nhàng.' },
  { chi: 'Thìn', range: '07:00 – 09:00', startHour: 7, endHour: 9, meridian: 'Túc Dương Minh Vị', code: 'ST', element: 'Thổ', advice: 'Ăn sáng đầy đủ, ấm nóng để dưỡng Vị khí cho cả ngày.', clinical: 'Bỏ bữa sáng lâu ngày làm tổn thương Vị khí, dễ viêm loét dạ dày.' },
  { chi: 'Tỵ', range: '09:00 – 11:00', startHour: 9, endHour: 11, meridian: 'Túc Thái Âm Tỳ', code: 'SP', element: 'Thổ', advice: 'Thời gian vàng học tập và làm việc trí óc (Tỳ vận hóa tinh vi).', clinical: 'Người Tỳ hư hay buồn ngủ, nặng đầu, mỏi tay chân vào cuối buổi sáng.' },
  { chi: 'Ngọ', range: '11:00 – 13:00', startHour: 11, endHour: 13, meridian: 'Thủ Thiếu Âm Tâm', code: 'HT', element: 'Hỏa', advice: 'Nghỉ ngơi, chợp mắt trưa 15–30 phút để dưỡng Tâm thần.', clinical: 'Lúc âm dương chuyển giao; người bệnh tim mạch tránh lao lực nắng gắt giờ Ngọ.' },
  { chi: 'Mùi', range: '13:00 – 15:00', startHour: 13, endHour: 15, meridian: 'Thủ Thái Dương Tiểu Trường', code: 'SI', element: 'Hỏa', advice: 'Uống đủ nước, để Tiểu trường phân thanh giáng trọc.', clinical: 'Đau bụng quặn trưa chiều hoặc tiểu vàng đậm gợi ý Tiểu trường nhiệt.' },
  { chi: 'Thân', range: '15:00 – 17:00', startHour: 15, endHour: 17, meridian: 'Túc Thái Dương Bàng Quang', code: 'BL', element: 'Thủy', advice: 'Vận động nhẹ, học ôn bài, bổ sung nước ấm giúp bài tiết.', clinical: 'Triều nhiệt buổi chiều hoặc đau dọc lưng gáy thường gợi ý kinh Bàng quang.' },
  { chi: 'Dậu', range: '17:00 – 19:00', startHour: 17, endHour: 19, meridian: 'Túc Thiếu Âm Thận', code: 'KI', element: 'Thủy', advice: 'Ăn tối thanh đạm vừa phải, hạn chế mặn để dưỡng Thận.', clinical: 'Sốt nhẹ chiều tối + ra mồ hôi trộm gợi ý Thận âm hư.' },
  { chi: 'Tuất', range: '19:00 – 21:00', startHour: 19, endHour: 21, meridian: 'Thủ Quyết Âm Tâm Bào', code: 'PC', element: 'Hỏa', advice: 'Thư giãn tinh thần, trò chuyện ấm áp, giảm màn hình ánh sáng xanh.', clinical: 'Tâm bào bảo vệ Tâm; phù hợp xoa bóp Nội quan giúp dễ vào giấc.' },
  { chi: 'Hợi', range: '21:00 – 23:00', startHour: 21, endHour: 23, meridian: 'Thủ Thiếu Dương Tam Tiêu', code: 'TE', element: 'Hỏa', advice: 'Ngâm chân nước ấm, lên giường trước 22h30 – 23h00.', clinical: 'Tam tiêu thông điều thủy đạo; nghỉ ngơi sớm giúp nội tiết ổn định.' },
];
