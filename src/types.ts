export type DomainTrack = 'yhct' | 'yhhd' | 'integrative' | 'classic';

export type NavSection =
  | 'home'
  | 'teacher'
  | 'library'
  | 'atlas3d'
  | 'yhct'
  | 'yhhd'
  | 'integrative'
  | 'diagrams'
  | 'practice';

export type MedicalFocusArea =
  | 'all'
  | 'yhct'
  | 'yhhd'
  | 'integrative'
  | 'herbs_formulas'
  | 'acupoints'
  | 'emergency';

export interface TeacherDeepLink {
  label: string;
  section: NavSection;
  docId?: string;
  subTab?: string;
  query?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  mode?: 'gemini' | 'local';
  modelName?: string;
  links?: TeacherDeepLink[];
}

export type DifficultyLevel = 'Cơ bản' | 'Trung cấp' | 'Lâm sàng';

export interface DocSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  table?: {
    headers: string[];
    rows: string[][];
  };
  callout?: {
    kind: 'key' | 'classic' | 'safety' | 'bridge';
    title: string;
    body: string;
  };
}

export interface StudyDocument {
  id: string;
  title: string;
  subtitle: string;
  track: DomainTrack;
  category: string;
  level: DifficultyLevel;
  readMinutes: number;
  sources: string[];
  tags: string[];
  summary: string;
  sections: DocSection[];
  isCustom?: boolean;
  createdAt?: string;
}

export interface HerbEntry {
  id: string;
  name: string;
  hanzi?: string;
  latin: string;
  group: string;
  isNamDuoc?: boolean;
  tinhVi: string;
  quyKinh: string;
  congNang: string;
  chuTri: string;
  lieuDung: string;
  phoiNgu: string;
  kiengKy: string;
  westNote: string;
  dangerLevel?: 'high' | 'caution' | 'normal';
}

export interface FormulaIngredient {
  herb: string;
  role: 'Quân' | 'Thần' | 'Tá' | 'Sứ' | 'Quân / Thần' | 'Tá / Sứ';
  dose: string;
  action: string;
}

export interface FormulaEntry {
  id: string;
  name: string;
  source: string;
  group: string;
  batPhap: string;
  ingredients: FormulaIngredient[];
  congNang: string;
  chuTri: string;
  giaGiam: string;
  westCorrelation: string;
  safetyNote: string;
}

export interface AcupointEntry {
  code: string;
  name: string;
  meridian: string;
  groupTags: string[];
  location: string;
  actions: string;
  indications: string;
  technique: string;
  contraindication: string;
  pregnancyCaution?: boolean;
}

export interface PathologyEntry {
  id: string;
  name: string;
  icd10: string;
  specialty: string;
  guideline: string;
  definition: string;
  diagnosisCriteria: string[];
  keyLabs: string[];
  firstLineTreatment: string[];
  lifestyle: string[];
  redFlags: string[];
  yhctCounterpart: string;
}

export interface LabReference {
  group: string;
  test: string;
  normalRange: string;
  unit: string;
  clinicalMeaning: string;
}

export interface DrugClassEntry {
  id: string;
  name: string;
  representatives: string;
  mechanism: string;
  indications: string;
  sideEffects: string;
  contraindications: string;
  monitoring: string;
  herbAlerts: string;
}

export interface HerbDrugInteraction {
  id: string;
  herb: string;
  drug: string;
  severity: 'Cao' | 'Trung bình' | 'Thận trọng';
  mechanism: string;
  clinicalRisk: string;
  action: string;
}

export interface IntegrativeDiseaseBridge {
  id: string;
  disease: string;
  yhhdView: {
    diagnosis: string;
    standardCare: string;
    monitoring: string;
  };
  yhctView: {
    diseaseName: string;
    patterns: string[];
    formulas: string[];
    acupoints: string[];
  };
  safeSynergy: string;
  redFlags: string[];
}

export interface ClassicBibliographyItem {
  id: string;
  title: string;
  author: string;
  era: string;
  track: DomainTrack;
  tier:
    | 'Kinh điển nền tảng'
    | 'Dược – Phương'
    | 'Châm cứu'
    | 'Nam dược Việt Nam'
    | 'Giáo trình ĐH & Bộ Y tế'
    | 'Quốc tế kinh điển'
    | 'Chẩn đoán & Lâm sàng'
    | 'Chuyên khảo Đặc biệt';
  highlights: string;
  studyTip: string;
  inUserShelf?: boolean;
  fileNote?: string;
}

export interface FlashcardItem {
  id: string;
  deck: 'YHCT Lý luận' | 'Vị thuốc & Bài thuốc' | 'Huyệt đạo' | 'YHHĐ Lâm sàng' | 'Tương tác & Cấp cứu';
  front: string;
  hint: string;
  back: string;
  source: string;
}

export interface QuizQuestion {
  id: string;
  topic: 'YHCT' | 'YHHĐ' | 'Kết hợp Đông–Tây' | 'An toàn & Cấp cứu';
  type: 'mcq' | 'case';
  stem: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  source: string;
}

export interface SrsProgress {
  [cardId: string]: {
    intervalDays: number;
    ease: number;
    dueAt: number;
    reps: number;
  };
}
