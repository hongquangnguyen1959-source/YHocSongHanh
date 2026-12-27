import { MedicalFocusArea, StudyDocument, TeacherDeepLink } from '../types';
import { YHCT_HERBS } from '../data/yhctHerbs';
import { YHCT_FORMULAS } from '../data/yhctFormulas';
import { YHCT_ACUPOINTS } from '../data/yhctAcupoints';
import { EMERGENCY_TT51, LAB_REFERENCES, YHHD_PATHOLOGY } from '../data/yhhdPathology';
import { HERB_DRUG_INTERACTIONS, YHHD_DRUG_CLASSES } from '../data/yhhdPharmacology';
import { CLASSIC_BIBLIOGRAPHY, INTEGRATIVE_BRIDGES } from '../data/integrativeMatrix';
import { KEY_PULSES, MERIDIAN_CLOCK, NGU_HANH_DATA, THAP_BAT_PHAN, THAP_CUU_UY, TONGUE_GUIDE } from '../data/yhctSafety';
import { COMPLETE_ACUPOINT_CLINICAL_DB } from '../data/ydaotoanthu/acupoints';
import { TUNG_POINTS } from '../data/ydaotoanthu/tungPoints';
import { JIA_YI_CONTRAINDICATIONS } from '../data/ydaotoanthu/jiaYiJingData';
import { HERBAL_MATERIA } from '../data/ydaotoanthu/herbalMateria';
import { TCM_SYNDROMES } from '../data/ydaotoanthu/tcmSyndromes';
import { WESTERN_DISEASES } from '../data/ydaotoanthu/westernDiseases';
import { WESTERN_DRUGS_DATABASE } from '../data/ydaotoanthu/westernDrugs';
import { MEDICAL_BOOKS } from '../data/ydaotoanthu/medicalBooks';

export interface RagHit {
  score: number;
  title: string;
  source: string;
  category: string;
  excerpt: string;
  link?: TeacherDeepLink;
}

const STOP_WORDS = new Set([
  'la', 'gi', 'cho', 'toi', 'em', 'thay', 'hoi', 've', 'cua', 'va', 'co', 'khong',
  'duoc', 'nhu', 'the', 'nao', 'tai', 'sao', 'can', 'nen', 'hay', 'trong', 'voi',
  'cac', 'mot', 'nhung', 'nguoi', 'bi', 'lam', 'khi', 'neu', 'minh', 'giang', 'day',
  'giai', 'thich', 'chi', 'tiet', 'con', 'biet', 'them', 'noi', 'chao', 'oi',
  'benh', 'nhan', 'dang', 'uong', 'dung', 'tra', 'thuoc', 'hoac', 'va', 'de', 'nhat',
]);

export function foldVi(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenizeQuery(query: string): string[] {
  return foldVi(query)
    .split(' ')
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

function scoreMatch(text: string, tokens: string[], rawFold: string): number {
  const hay = ` ${foldVi(text)} `;
  let score = 0;
  if (rawFold.length >= 4 && hay.includes(` ${rawFold} `)) score += 14;
  for (const tk of tokens) {
    if (hay.includes(` ${tk} `)) score += tk.length >= 4 ? 4 : 2;
    else if (tk.length >= 4 && hay.includes(tk)) score += 1.5;
  }
  return score;
}

/**
 * Searches ALL built-in & custom documents, herbs, formulas, acupoints, pathology,
 * labs, drug classes, interactions, East-West matrix, safety rules, and classics.
 */
export function retrieveMedicalPassages(
  query: string,
  documents: StudyDocument[],
  focus: MedicalFocusArea = 'all',
  limit = 6
): RagHit[] {
  const rawFold = foldVi(query);
  const tokens = tokenizeQuery(query);
  const hits: RagHit[] = [];

  const focusBoost = (kind: string) => {
    if (focus === 'all') return 0;
    if (focus === 'yhct' && (kind.includes('YHCT') || kind.includes('Vị thuốc') || kind.includes('Bài thuốc') || kind.includes('Huyệt'))) return 3;
    if (focus === 'yhhd' && (kind.includes('YHHĐ') || kind.includes('Xét nghiệm') || kind.includes('Dược lý'))) return 3;
    if (focus === 'integrative' && (kind.includes('Đông – Tây') || kind.includes('Tương tác'))) return 3.5;
    if (focus === 'herbs_formulas' && (kind.includes('Vị thuốc') || kind.includes('Bài thuốc') || kind.includes('Thập'))) return 4;
    if (focus === 'acupoints' && kind.includes('Huyệt')) return 4;
    if (focus === 'emergency' && (kind.includes('Cấp cứu') || kind.includes('Tương tác'))) return 4.5;
    return 0;
  };

  // Emergency TT51 check
  const emText = `phản vệ sốc phản vệ adrenalin thông tư 51 độ II độ III khó thở mề đay cấp cứu đột quỵ be-fast cpr`;
  const emScore = scoreMatch(emText, tokens, rawFold) + focusBoost('Cấp cứu');
  if (emScore >= 3) {
    hits.push({
      score: emScore + (rawFold.includes('phan ve') || rawFold.includes('adrenalin') ? 15 : 0),
      title: EMERGENCY_TT51.title,
      source: 'Thông tư 51/2017/TT-BYT',
      category: 'Cấp cứu & An toàn',
      excerpt: `${EMERGENCY_TT51.adrenalinDose.slice(0, 4).join(' ')} ${EMERGENCY_TT51.grades[1].grade}: ${EMERGENCY_TT51.grades[1].action}`,
      link: { label: 'Mở Phác đồ TT 51/2017', section: 'yhhd', subTab: 'emergency' },
    });
  }

  // Thập bát phản / Thập cửu úy
  if (rawFold.includes('thap bat') || rawFold.includes('thap cuu') || rawFold.includes('phan nhau') || rawFold.includes('ky nhau') || rawFold.includes('phoi ngu')) {
    const s = 12 + focusBoost('Thập');
    hits.push({
      score: s,
      title: 'Thập bát phản & Thập cửu úy',
      source: 'Dược học cổ truyền — An toàn phối ngũ',
      category: 'An toàn YHCT',
      excerpt: THAP_BAT_PHAN.map((x) => `${x.base} phản ${x.conflicts.join(', ')}`).join(' · ') +
        ' | Thập cửu úy tiêu biểu: ' + THAP_CUU_UY.slice(0, 5).map((p) => `${p.a} úy ${p.b}`).join('; '),
      link: { label: 'Xem bảng Thập bát phản', section: 'yhct', subTab: 'safety' },
    });
  }

  // Curriculum Documents
  for (const doc of documents) {
    const fullHay = `${doc.title} ${doc.subtitle} ${doc.summary} ${doc.category} ${doc.tags.join(' ')}`;
    let sc = scoreMatch(fullHay, tokens, rawFold) + focusBoost(doc.track === 'yhct' ? 'YHCT' : doc.track === 'yhhd' ? 'YHHĐ' : 'Đông – Tây');
    if (sc >= 3) {
      const topSec = doc.sections
        .map((s) => ({
          s,
          ss: scoreMatch(`${s.heading} ${(s.paragraphs || []).join(' ')} ${(s.bullets || []).join(' ')} ${s.callout?.body || ''}`, tokens, rawFold),
        }))
        .sort((a, b) => b.ss - a.ss)[0];
      const secText = topSec?.s
        ? `${topSec.s.heading}: ${[...(topSec.s.paragraphs || []), ...(topSec.s.bullets || []).slice(0, 3)].join(' ')}${topSec.s.callout ? ` — Lưu ý: ${topSec.s.callout.body}` : ''}`
        : doc.summary;
      hits.push({
        score: sc + (topSec?.ss ? topSec.ss * 0.35 : 0),
        title: doc.title,
        source: doc.sources[0] || doc.category,
        category: doc.track === 'yhct' ? 'Bài giảng YHCT' : doc.track === 'yhhd' ? 'Bài giảng YHHĐ' : doc.track === 'classic' ? 'Y thư Kinh điển' : 'Bài giảng Đông – Tây',
        excerpt: secText.slice(0, 520),
        link: { label: `Đọc bài: ${doc.title.slice(0, 36)}`, section: 'library', docId: doc.id },
      });
    }
  }

  // Herbs
  for (const h of YHCT_HERBS) {
    const baseName = foldVi(h.name.split('(')[0]);
    const sc = scoreMatch(`${h.name} ${h.latin} ${h.group} ${h.congNang} ${h.chuTri} ${h.kiengKy} ${h.westNote}`, tokens, rawFold) + focusBoost('Vị thuốc');
    if (sc >= 3.5) {
      const exactHerbBonus = baseName.length >= 3 && rawFold.includes(baseName) ? 11 : 0;
      hits.push({
        score: sc + exactHerbBonus,
        title: `Vị thuốc ${h.name} (${h.latin})`,
        source: h.isNamDuoc ? 'Nam dược Việt Nam' : `Dược học YHCT — Nhóm ${h.group}`,
        category: 'Vị thuốc',
        excerpt: `Tính vị: ${h.tinhVi}; Quy kinh: ${h.quyKinh}. Công năng: ${h.congNang} Chủ trị: ${h.chuTri} Liều: ${h.lieuDung}. Kiêng kỵ: ${h.kiengKy} Ghi chú Tây y: ${h.westNote}`,
        link: { label: `Tra vị thuốc ${h.name.split('(')[0].trim()}`, section: 'yhct', subTab: 'herbs', query: h.name.split('(')[0].trim() },
      });
    }
  }

  // Formulas
  for (const f of YHCT_FORMULAS) {
    const ings = f.ingredients.map((i) => `${i.herb} (${i.role} ${i.dose})`).join(', ');
    const sc = scoreMatch(`${f.name} ${f.source} ${f.group} ${f.chuTri} ${f.congNang} ${ings}`, tokens, rawFold) + focusBoost('Bài thuốc');
    if (sc >= 3.5) {
      hits.push({
        score: sc + (rawFold.includes(foldVi(f.name)) ? 14 : 0),
        title: `Bài thuốc ${f.name}`,
        source: f.source,
        category: 'Bài thuốc cổ phương',
        excerpt: `Pháp trị: ${f.batPhap}. Công năng: ${f.congNang} Chủ trị: ${f.chuTri} Thành phần: ${ings}. An toàn: ${f.safetyNote}`,
        link: { label: `Xem bài thuốc ${f.name}`, section: 'yhct', subTab: 'formulas', query: f.name },
      });
    }
  }

  // Acupoints
  for (const a of YHCT_ACUPOINTS) {
    const sc = scoreMatch(`${a.code} ${a.name} ${a.meridian} ${a.indications} ${a.actions} ${a.location}`, tokens, rawFold) + focusBoost('Huyệt đạo');
    if (sc >= 3.5) {
      hits.push({
        score: sc + (rawFold.includes(foldVi(a.name)) || rawFold.includes(a.code.toLowerCase()) ? 14 : 0),
        title: `Huyệt ${a.name} (${a.code})`,
        source: a.meridian,
        category: 'Huyệt đạo',
        excerpt: `Vị trí: ${a.location} Công năng: ${a.actions} Chủ trị: ${a.indications} Kỹ thuật: ${a.technique} Chống chỉ định: ${a.contraindication}`,
        link: { label: `Tra huyệt ${a.name} (${a.code})`, section: 'yhct', subTab: 'acupoints', query: a.name },
      });
    }
  }

  // Pathology
  for (const p of YHHD_PATHOLOGY) {
    const sc = scoreMatch(`${p.name} ${p.icd10} ${p.specialty} ${p.definition} ${p.yhctCounterpart} ${p.firstLineTreatment.join(' ')}`, tokens, rawFold) + focusBoost('YHHĐ');
    if (sc >= 3.5) {
      hits.push({
        score: sc + (rawFold.includes(foldVi(p.name.split('(')[0].trim())) ? 12 : 0),
        title: `${p.name} (${p.icd10})`,
        source: p.guideline,
        category: 'Bệnh học YHHĐ',
        excerpt: `${p.definition} Chẩn đoán: ${p.diagnosisCriteria.slice(0, 3).join('; ')}. Điều trị nền tảng: ${p.firstLineTreatment.slice(0, 2).join(' ')}. Cờ đỏ: ${p.redFlags[0]}. Đối chiếu YHCT: ${p.yhctCounterpart}`,
        link: { label: `Mở bệnh học: ${p.name.split('(')[0].trim()}`, section: 'yhhd', subTab: 'pathology', query: p.name.split('(')[0].trim() },
      });
    }
  }

  // Interactions (exact herb + drug phrase bonuses!)
  for (const it of HERB_DRUG_INTERACTIONS) {
    const herbBase = foldVi(it.herb.split('(')[0]);
    const drugParts = it.drug.split('/').map((d) => foldVi(d.trim().split('(')[0]));
    const herbHit = herbBase.length >= 3 && rawFold.includes(herbBase);
    const drugHit = drugParts.some((d) => d.length >= 3 && rawFold.includes(d));
    const sc =
      scoreMatch(`${it.herb} ${it.drug} ${it.mechanism} ${it.clinicalRisk} ${it.action}`, tokens, rawFold) +
      focusBoost('Tương tác') +
      (herbHit ? 16 : 0) +
      (drugHit ? 10 : 0);
    if (sc >= 4.5) {
      hits.push({
        score: sc,
        title: `Tương tác (${it.severity}): ${it.herb} × ${it.drug}`,
        source: 'Cảnh báo An toàn Đông – Tây y',
        category: 'Tương tác thuốc',
        excerpt: `Cơ chế: ${it.mechanism} Nguy cơ: ${it.clinicalRisk} Khuyến nghị: ${it.action}`,
        link: { label: `Mở Bộ tra tương tác`, section: 'integrative', subTab: 'interactions', query: drugHit ? 'Warfarin' : it.herb.split('(')[0].trim().split(' ')[0] },
      });
    }
  }

  // East-West bridges
  for (const b of INTEGRATIVE_BRIDGES) {
    const sc = scoreMatch(`${b.disease} ${b.yhctView.diseaseName} ${b.yhctView.patterns.join(' ')} ${b.safeSynergy}`, tokens, rawFold) + focusBoost('Đông – Tây');
    if (sc >= 3.5) {
      hits.push({
        score: sc,
        title: `Song chẩn Đông – Tây: ${b.disease}`,
        source: 'Ma trận Tích hợp Y Học Song Hành',
        category: 'Kết hợp Đông – Tây',
        excerpt: `YHHĐ: ${b.yhhdView.standardCare} YHCT (${b.yhctView.diseaseName}): thể ${b.yhctView.patterns.slice(0, 2).join(', ')}; bài ${b.yhctView.formulas.join(', ')}; huyệt ${b.yhctView.acupoints.slice(0, 4).join(', ')}. Phối hợp an toàn: ${b.safeSynergy} Cờ đỏ: ${b.redFlags[0]}`,
        link: { label: `Xem đối chiếu: ${b.disease}`, section: 'integrative', subTab: 'matrix', query: b.disease },
      });
    }
  }

  // Labs, Drug Classes, Tongue/Pulse/Ngũ hành/Meridian Clock/Bibliography
  for (const l of LAB_REFERENCES) {
    const sc = scoreMatch(`${l.group} ${l.test} ${l.clinicalMeaning}`, tokens, rawFold) + focusBoost('Xét nghiệm');
    if (sc >= 4.5) {
      hits.push({
        score: sc,
        title: `Xét nghiệm ${l.test}`,
        source: `Tham chiếu YHHĐ — ${l.group}`,
        category: 'Xét nghiệm chuẩn',
        excerpt: `Khoảng bình thường: ${l.normalRange} ${l.unit}. Ý nghĩa: ${l.clinicalMeaning}`,
        link: { label: 'Bảng xét nghiệm chuẩn', section: 'yhhd', subTab: 'labs', query: l.test.split('(')[0].trim() },
      });
    }
  }

  for (const d of YHHD_DRUG_CLASSES) {
    const sc = scoreMatch(`${d.name} ${d.representatives} ${d.mechanism} ${d.indications} ${d.herbAlerts}`, tokens, rawFold) + focusBoost('Dược lý');
    if (sc >= 4.5) {
      hits.push({
        score: sc,
        title: d.name,
        source: 'Dược lý lâm sàng YHHĐ',
        category: 'Dược lý',
        excerpt: `Thuốc đại biểu: ${d.representatives}. Cơ chế: ${d.mechanism} Tác dụng phụ: ${d.sideEffects} Cảnh báo Đông–Tây: ${d.herbAlerts}`,
        link: { label: 'Mở Dược lý học', section: 'yhhd', subTab: 'drugs', query: d.name.split(' ')[0] },
      });
    }
  }

  if (rawFold.includes('luoi') || rawFold.includes('thiet chan')) {
    hits.push({
      score: 10,
      title: 'Thiệt chẩn (Khám chất lưỡi & rêu lưỡi)',
      source: 'Tứ chẩn YHCT',
      category: 'YHCT Chẩn đoán',
      excerpt: TONGUE_GUIDE.map((t) => `${t.type}: ${t.meaning}`).join(' | '),
      link: { label: 'Xem minh họa Thiệt chẩn', section: 'yhct', subTab: 'diagnostics' },
    });
  }

  if (rawFold.includes('mach ') || rawFold.includes('xem mach') || rawFold.includes('mach chan') || rawFold.includes('mach huyen')) {
    hits.push({
      score: 10,
      title: 'Mạch chẩn (12 loại mạch thường gặp)',
      source: 'Tứ chẩn YHCT',
      category: 'YHCT Chẩn đoán',
      excerpt: KEY_PULSES.slice(0, 6).map((p) => `${p.name}: ${p.meaning} (Tây y: ${p.westNote})`).join(' | '),
      link: { label: 'Bảng 12 loại mạch', section: 'yhct', subTab: 'diagnostics' },
    });
  }

  if (rawFold.includes('ngu hanh') || rawFold.includes('tuong sinh') || rawFold.includes('tuong khac')) {
    hits.push({
      score: 11,
      title: 'Học thuyết Ngũ Hành (Tương sinh – Tương khắc)',
      source: 'Hoàng Đế Nội Kinh',
      category: 'Lý luận YHCT',
      excerpt: NGU_HANH_DATA.map((e) => `${e.name} (${e.tang}/${e.phu}, sinh ${e.sinhRa.split(' ')[0]}, khắc ${e.khacChe.split(' ')[0]})`).join(' · ') + '. ' + NGU_HANH_DATA[0].clinicalTip,
      link: { label: 'Mở Sơ đồ Ngũ Hành', section: 'diagrams' },
    });
  }

  if (rawFold.includes('ty ngo') || rawFold.includes('canh gio') || rawFold.includes('luu chu') || rawFold.includes('gio dan') || rawFold.includes('gio ty')) {
    hits.push({
      score: 11,
      title: 'Đồng hồ Tý Ngọ Lưu Chú (12 canh giờ)',
      source: 'Kinh lạc YHCT',
      category: 'Dưỡng sinh & Kinh lạc',
      excerpt: MERIDIAN_CLOCK.slice(0, 6).map((m) => `Giờ ${m.chi} (${m.range}): ${m.meridian}`).join(' · ') + ' ...',
      link: { label: 'Mở Đồng hồ Tý Ngọ Lưu Chú', section: 'diagrams' },
    });
  }

  // Individual Bibliography Books (including user's phone Y Học shelf)
  for (const b of CLASSIC_BIBLIOGRAPHY) {
    const sc = scoreMatch(`${b.title} ${b.author} ${b.tier} ${b.highlights} ${b.fileNote || ''}`, tokens, rawFold);
    if (sc >= 4) {
      hits.push({
        score: sc + (rawFold.includes(foldVi(b.title.split('(')[0].trim())) ? 12 : 0),
        title: `Sách: ${b.title}`,
        source: `${b.author} (${b.era})`,
        category: b.inUserShelf ? 'Tủ sách Y Học của bạn' : 'Thư mục kinh điển',
        excerpt: `${b.highlights} Gợi ý học: ${b.studyTip}${b.fileNote ? ` [${b.fileNote}]` : ''}`,
        link: { label: 'Mở Tủ sách Y Học', section: 'integrative', subTab: 'bibliography' },
      });
    }
  }

  if (rawFold.includes('sach') || rawFold.includes('y thu') || rawFold.includes('giao trinh') || rawFold.includes('doc gi') || rawFold.includes('tai lieu hay') || rawFold.includes('tu sach')) {
    hits.push({
      score: 11,
      title: `Danh mục ${CLASSIC_BIBLIOGRAPHY.length} Y thư & Giáo trình Kinh điển`,
      source: 'Tủ sách Y Học Song Hành',
      category: 'Thư mục kinh điển',
      excerpt: CLASSIC_BIBLIOGRAPHY.slice(0, 10).map((b) => `${b.title} (${b.author})`).join(' · '),
      link: { label: `Xem ${CLASSIC_BIBLIOGRAPHY.length} Y thư kinh điển`, section: 'integrative', subTab: 'bibliography' },
    });
  }

  // Expanded Ydaotoanthu Clinical Acupoints (421 WHO + Extra)
  if (tokens.length > 0 || rawFold.length >= 2) {
    for (const [code, ap] of Object.entries(COMPLETE_ACUPOINT_CLINICAL_DB)) {
      const codeFold = code.toLowerCase();
      const exactCode = rawFold.includes(codeFold) || rawFold.includes(codeFold.replace('-', ' '));
      const sc = scoreMatch(`${code} ${ap.chineseName || ''} ${ap.actions} ${ap.indications.join(' ')} ${ap.specialRole}`, tokens, rawFold) + (exactCode ? 16 : 0) + focusBoost('Huyệt');
      if (sc >= 7) {
        hits.push({
          score: sc,
          title: `Huyệt ${code} (${ap.specialRole || 'Chuẩn WHO'})`,
          source: 'Y Đạo Toàn Thư — 421 Huyệt Lâm Sàng WHO',
          category: 'Huyệt đạo 3D',
          excerpt: `Vị trí: ${ap.location} Giải phẫu: ${ap.anatomy} Độ sâu: ${ap.depth} Công năng: ${ap.actions} Chủ trị: ${ap.indications.slice(0, 4).join('; ')}`,
          link: { label: `Mở Huyệt ${code} (3D Atlas)`, section: 'atlas3d', subTab: 'who421', query: code },
        });
      }
    }

    // Master Tung Points
    for (const tp of TUNG_POINTS) {
      const nameFold = foldVi(tp.name);
      const exactTung = rawFold.includes(tp.code.toLowerCase()) || (nameFold.length >= 4 && rawFold.includes(nameFold));
      const sc = scoreMatch(`${tp.code} ${tp.name} ${tp.zone} ${tp.indications.slice(0, 5).join(' ')}`, tokens, rawFold) + (exactTung ? 15 : 0) + focusBoost('Huyệt');
      if (sc >= 8) {
        hits.push({
          score: sc,
          title: `Đổng Thị ĐT ${tp.code} — ${tp.vietnameseName}`,
          source: tp.sourceBook,
          category: 'Đổng Thị Kỳ Huyệt',
          excerpt: `Vị trí: ${tp.location.slice(0, 220)}. Chủ trị: ${tp.indications.slice(0, 5).join('; ')}. Châm pháp: ${tp.needlingMethod.slice(0, 180)}`,
          link: { label: `Tra ĐT ${tp.code} ${tp.name}`, section: 'atlas3d', subTab: 'tung', query: tp.code },
        });
      }
    }

    // Jia Yi Jing contraindication rules
    if (rawFold.includes('giap at') || rawFold.includes('cam cham') || rawFold.includes('cam cuu') || rawFold.includes('chong chi dinh cham')) {
      for (const jr of JIA_YI_CONTRAINDICATIONS) {
        const sc = scoreMatch(`${jr.code} ${jr.name} ${jr.classicalRule} ${jr.modernAnatomyReason}`, tokens, rawFold) + 5;
        if (sc >= 7) {
          hits.push({
            score: sc,
            title: `Giáp Ất Kinh — Cấm kỵ ${jr.name} (${jr.code})`,
            source: 'Châm Cứu Giáp Ất Kinh (Hoàng Phủ Mật)',
            category: 'An toàn châm cứu',
            excerpt: `Quy tắc cổ: ${jr.classicalRule} Giải phẫu YHHĐ: ${jr.modernAnatomyReason}`,
            link: { label: 'Mở Cấm kỵ Giáp Ất Kinh', section: 'atlas3d', subTab: 'jiayi' },
          });
        }
      }
    }

    // Bensky 300+ Herbal Materia Medica
    for (const h of HERBAL_MATERIA) {
      const nameFold = foldVi(h.vietnameseName);
      const exactHerb = nameFold.length >= 3 && rawFold.includes(nameFold);
      const sc = scoreMatch(`${h.vietnameseName} ${h.pinyinName} ${h.botanicalName} ${h.actions.join(' ')} ${h.clinicalIndications.join(' ')}`, tokens, rawFold) + (exactHerb ? 12 : 0) + focusBoost('Vị thuốc');
      if (sc >= 8) {
        hits.push({
          score: sc,
          title: `Dược điển Bensky: ${h.vietnameseName} (${h.pinyinName})`,
          source: 'Chinese Herbal Medicine — Dan Bensky 3rd Ed.',
          category: 'Vị thuốc Bensky',
          excerpt: `Tính vị: ${h.properties.nature}, ${h.properties.flavors.join(', ')}; Quy kinh: ${h.properties.channels.join(', ')}. Liều: ${h.dosageGram}. Công năng: ${h.actions.join('; ')}. Kiêng kỵ: ${h.contraindications}`,
          link: { label: `Tra Bensky: ${h.vietnameseName}`, section: 'yhct', subTab: 'bensky', query: h.vietnameseName },
        });
      }
    }

    // 16 TCM Syndromes
    for (const s of TCM_SYNDROMES) {
      const nameFold = foldVi(s.name);
      const sc = scoreMatch(`${s.name} ${s.englishName} ${s.keyEtiology} ${s.treatmentPrinciple} ${s.primaryHerbalFormula.name} ${s.westernCorrelations.diseases.join(' ')}`, tokens, rawFold) + (rawFold.includes(nameFold) ? 14 : 0) + focusBoost('YHCT');
      if (sc >= 7) {
        hits.push({
          score: sc,
          title: `Hội chứng YHCT: ${s.name}`,
          source: 'Y Đạo Toàn Thư — 16 Hội chứng biện chứng',
          category: 'Hội chứng YHCT',
          excerpt: `Pháp trị: ${s.treatmentPrinciple}. Mạch: ${s.pulseSigns.type}. Lưỡi: ${s.tongueSigns.body} (${s.tongueSigns.coating}). Bài thuốc: ${s.primaryHerbalFormula.name}. Liên hệ Tây y: ${s.westernCorrelations.diseases.slice(0, 3).join(', ')}`,
          link: { label: `Xem hội chứng ${s.name}`, section: 'yhct', subTab: 'syndromes', query: s.name },
        });
      }
    }

    // 24 Western Diseases (Guyton physiology + nutrition)
    for (const d of WESTERN_DISEASES) {
      const nameFold = foldVi(d.nameVi);
      const sc = scoreMatch(`${d.nameVi} ${d.nameEn} ${d.icd10} ${d.tcmSyndromeCorrespondence} ${d.guytonPhysiology.system}`, tokens, rawFold) + (rawFold.includes(nameFold) ? 12 : 0) + focusBoost('YHHĐ');
      if (sc >= 7) {
        hits.push({
          score: sc,
          title: `Bệnh học Guyton: ${d.nameVi} (${d.icd10})`,
          source: 'Guyton & Hall · Dinh dưỡng lâm sàng',
          category: 'Bệnh học YHHĐ',
          excerpt: `${d.guytonPhysiology.homeostasisDisruption} Đối chiếu YHCT: ${d.tcmSyndromeCorrespondence}. Cờ đỏ: ${d.redFlags[0] || ''}`,
          link: { label: `Mở ${d.nameVi}`, section: 'yhhd', subTab: 'guyton_diseases', query: d.nameVi },
        });
      }
    }

    // 255 Western Drugs
    const GENERIC_DRUG_PREFIX = new Set(['huyet', 'vitamin', 'natri', 'kali', 'canxi', 'magie', 'tinh', 'dich', 'nuoc', 'chiet', 'dung', 'duong', 'muoi']);
    for (const d of WESTERN_DRUGS_DATABASE) {
      const activeFold = foldVi(d.activeIngredient.split('(')[0]);
      const activeBase = activeFold.split(' ')[0] || '';
      const brandHit = d.commonBrandNames.some((b) => b.length >= 4 && rawFold.includes(foldVi(b)));
      const exactDrug =
        (activeFold.length >= 4 && rawFold.includes(activeFold)) ||
        (activeBase.length >= 5 && !GENERIC_DRUG_PREFIX.has(activeBase) && rawFold.includes(` ${activeBase} `) || (activeBase.length >= 5 && !GENERIC_DRUG_PREFIX.has(activeBase) && new RegExp(`\\b${activeBase}\\b`).test(rawFold))) ||
        brandHit;
      const sc = scoreMatch(`${d.activeIngredient} ${d.groupName} ${d.commonBrandNames.join(' ')} ${d.indications.join(' ')}`, tokens, rawFold) + (exactDrug ? 18 : 0) + focusBoost('Dược lý');
      if (sc >= 8) {
        hits.push({
          score: sc,
          title: `Thuốc Tây y: ${d.activeIngredient}`,
          source: `Dược thư — Nhóm ${d.category} (${d.groupName})`,
          category: 'Thuốc Tây y',
          excerpt: `Biệt dược: ${d.commonBrandNames.slice(0, 4).join(', ')}. Cơ chế: ${d.mechanismOfAction}. Liều chuẩn: ${d.standardDosage}. Chống chỉ định: ${d.contraindications.slice(0, 3).join('; ')}`,
          link: { label: `Tra thuốc ${d.activeIngredient.split('(')[0].trim()}`, section: 'yhhd', subTab: 'drug_db', query: d.activeIngredient.split('(')[0].trim() },
        });
      }
    }

    // 81 Medical Books Vault
    for (const b of MEDICAL_BOOKS) {
      const sc = scoreMatch(`${b.title} ${b.author} ${b.categoryLabel} ${b.summary}`, tokens, rawFold);
      if (sc >= 8) {
        hits.push({
          score: sc,
          title: `Y thư: ${b.title}`,
          source: `${b.author} (${b.categoryLabel})`,
          category: 'Kho 81 sách Y Đạo Toàn Thư',
          excerpt: b.summary.slice(0, 320),
          link: { label: 'Mở Kho 81 sách', section: 'integrative', subTab: 'vault81' },
        });
      }
    }
  }

  hits.sort((a, b) => b.score - a.score);
  const picked: RagHit[] = [];
  const catCounts = new Map<string, number>();
  const overflow: RagHit[] = [];
  for (const h of hits) {
    const cnt = catCounts.get(h.category) || 0;
    if (cnt < 2 && picked.length < limit) {
      picked.push(h);
      catCounts.set(h.category, cnt + 1);
    } else {
      overflow.push(h);
    }
  }
  for (const h of overflow) {
    if (picked.length >= limit) break;
    picked.push(h);
  }
  return picked;
}

/**
 * Generates a warm, scholarly, library-grounded reply 100% offline when no Gemini API key is configured
 * or when the network is unavailable — modeled after PhatphapKhaitam's fallbackDiscourse pattern.
 */
export function buildOfflineTeacherReply(
  query: string,
  documents: StudyDocument[],
  focus: MedicalFocusArea
): { text: string; links: TeacherDeepLink[] } {
  const f = foldVi(query);

  // Warm greeting check
  if (/^(chao|xin chao|hi|hello|alo|a lo|test|thu micro|thay oi)\b/.test(f) && f.split(' ').length <= 5) {
    return {
      text: `**Thầy Minh Y xin chào em.**\n\nRất vui được đồng hành cùng em hôm nay trên con đường học tập **Y học cổ truyền (YHCT)** và **Y học hiện đại (YHHĐ)**.\n\nEm đang muốn cùng Thầy tìm hiểu chủ đề nào? Em có thể hỏi về lý luận Âm Dương – Ngũ Hành, phân tích một vị thuốc / bài thuốc cổ phương, cách định vị huyệt đạo an toàn, phác đồ bệnh học Bộ Y tế, **tương tác thuốc Đông – Tây y**, hay thử một tình huống cấp cứu cờ đỏ! *(Hiện đang chạy Chế độ AI Nội Tại offline — hoàn toàn miễn phí và không cần API Key.)*`,
      links: [
        { label: `Thư viện ${documents.length} chuyên khảo`, section: 'library' },
        { label: 'Tra cứu tương tác thuốc', section: 'integrative', subTab: 'interactions' },
      ],
    };
  }

  const hits = retrieveMedicalPassages(query, documents, focus, 4);
  const links: TeacherDeepLink[] = [];
  const seenLink = new Set<string>();
  for (const h of hits) {
    if (h.link && !seenLink.has(h.link.label)) {
      seenLink.add(h.link.label);
      links.push(h.link);
    }
  }

  if (hits.length === 0) {
    return {
      text: `**Thầy Minh Y lắng nghe câu hỏi của em.**\n\nThầy chưa tìm thấy đoạn trích khớp trực tiếp với từ khóa *"${query}"* trong kho học liệu nội tại hiện có.\n\n**Gợi ý để Thầy giảng sát ý nhất:**\n- Thử hỏi cụ thể theo tên chủ đề: *Tứ quân tử thang*, *Lục vị địa hoàng hoàn*, *Đan sâm và Warfarin*, *Hợp cốc (LI4)*, *Đái tháo đường QĐ 5481*, *Phản vệ TT 51/2017*, *Tý Ngọ Lưu Chú*, *Thiệt chẩn*, *Mạch Huyền*, hoặc *Hải Thượng Lãn Ông*.\n- Hoặc em có thể gắn **Khóa Gemini API (tùy chọn)** ở nút **API Key** góc trên để Thầy mở rộng giảng sâu mọi câu hỏi lâm sàng không giới hạn.\n\n**Lưu ý an toàn:** Với tình huống cấp cứu hoặc triệu chứng thực tế đang xảy ra, em luôn ưu tiên đưa người bệnh đi khám bác sĩ hoặc gọi **115** nhé.`,
      links: [
        { label: 'Mở Thư viện tài liệu', section: 'library' },
        { label: 'Luyện ca lâm sàng', section: 'practice' },
      ],
    };
  }

  const primary = hits[0];
  const secondary = hits.slice(1, 4);
  const isSafetyUrgent =
    /phan ve|soc|dot quy|meo mieng|dau nguc|xuat huyet|sot xuat huyet|warfarin|phu tu|cam thao|bi tieu|tu hai|mang thai|co thai/.test(f);

  const lines: string[] = [
    `**Chào em, câu hỏi của em chạm đúng điểm cốt lõi về "${primary.title}".**`,
    '',
    `**1. Trích dẫn & Cơ sở Tài liệu trong Ứng dụng:**`,
    `> *"${primary.excerpt.slice(0, 380)}${primary.excerpt.length > 380 ? '…' : ''}"*`,
    `*(Nguồn: ${primary.source} — ${primary.category})*`,
    '',
    `**2. Giảng giải & Liên hệ Kiến thức Liên quan:**`,
  ];

  if (secondary.length > 0) {
    for (const s of secondary) {
      lines.push(`- **${s.title}** (*${s.source}*): ${s.excerpt.slice(0, 210)}${s.excerpt.length > 210 ? '…' : ''}`);
    }
  } else {
    lines.push(
      '- Khi học chủ đề này, em luôn đặt hai lăng kính song song: **YHHĐ** để chẩn đoán xác định và loại trừ nguy hiểm cấp tính, và **YHCT** để hiểu chỉnh thể – biện chứng – điều hòa lâu dài.'
    );
  }

  lines.push('');
  lines.push(`**3. Lưu ý An toàn & Tư duy Lâm sàng:**`);
  if (isSafetyUrgent) {
    lines.push(
      '- **CẢNH BÁO AN TOÀN CAO:** Câu hỏi của em có yếu tố nguy cơ / cấp cứu / tương tác thuốc trọng yếu. Hãy kiểm tra dấu hiệu cờ đỏ (sinh hiệu, ý thức, khó thở, xuất huyết, thai kỳ, thuốc kháng đông) và **ưu tiên xử trí YHHĐ / gọi 115 ngay** khi có dấu hiệu nguy kịch!'
    );
  } else {
    lines.push(
      '- Luôn khai thác song song **cả thuốc Tây lẫn thuốc Nam / thảo dược / TPCN** người bệnh đang dùng, tránh tự ý ngưng thuốc nền khi chưa có chỉ định của bác sĩ.'
    );
  }

  lines.push('');
  lines.push(`**4. Bước ôn tập Thầy gợi ý cho em:**`);
  lines.push(`- Nhấn vào các thẻ tài liệu đính kèm ngay bên dưới để đọc trọn bảng biểu gốc, sau đó vào mục **Ôn tập & Ca lâm sàng** để tự kiểm tra trí nhớ.`);
  lines.push(`- *(Chế độ AI Nội Tại offline · Gắn khóa Gemini API tùy chọn nếu em muốn Thầy phân tích sâu ca bệnh riêng của em.)*`);

  return { text: lines.join('\n'), links: links.slice(0, 3) };
}
