import {
  ArrowRight,
  BookOpen,
  Compass,
  GraduationCap,
  Layers,
  Leaf,
  ShieldAlert,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { NavSection, StudyDocument } from '../types';
import { YHHD_PATHOLOGY } from '../data/yhhdPathology';
import { HERB_DRUG_INTERACTIONS } from '../data/yhhdPharmacology';
import { FLASHCARDS, QUIZ_QUESTIONS } from '../data/studyBank';
import { CLASSIC_BIBLIOGRAPHY } from '../data/integrativeMatrix';

interface HomeViewProps {
  documents: StudyDocument[];
  onNavigate: (section: NavSection, payload?: { docId?: string; subTab?: string }) => void;
  masteredCards: number;
  bestQuizScore: number | null;
}

export function HomeView({ documents, onNavigate, masteredCards, bestQuizScore }: HomeViewProps) {
  const featuredDocs = documents.slice(0, 6);

  return (
    <div className="view-enter">
      {/* Editorial Hero */}
      <section className="hero-card" aria-label="Giới thiệu Y Học Song Hành">
        <img
          src="/hero-editorial.jpg"
          alt="Minh họa dược liệu cổ truyền và ống nghe y học hiện đại"
          className="hero-bg"
        />
        <div className="hero-scrim" />
        <div className="hero-inner">
          <div className="hero-kicker">Kho Học Liệu &amp; Thực Hành Lâm Sàng</div>
          <h1 className="hero-title">Y Học Song Hành</h1>
          <p className="hero-subtitle">
            Nền tảng giảng dạy và tra cứu hệ thống kết nối tinh hoa{' '}
            <strong>Y học cổ truyền (YHCT)</strong> với chuẩn mực thực chứng của{' '}
            <strong>Y học hiện đại (YHHĐ)</strong> — đã biên soạn sẵn thư viện tài liệu kinh điển,
            dược liệu, huyệt đạo, bệnh học và cảnh báo tương tác an toàn.
          </p>
          <div className="hero-actions">
            <button
              id="btn-hero-teacher"
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('teacher')}
            >
              <Sparkles size={17} />
              Hỏi Thầy Minh Y (AI)
            </button>
            <button
              id="btn-hero-atlas3d"
              type="button"
              className="btn btn-yhct"
              onClick={() => onNavigate('atlas3d')}
            >
              <BookOpen size={17} />
              Mô hình 3D &amp; Huyệt đạo
            </button>
            <button
              id="btn-hero-library"
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate('library')}
            >
              <BookOpen size={17} />
              Thư viện ({documents.length} bài)
            </button>
            <button
              id="btn-hero-practice"
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate('practice')}
            >
              <GraduationCap size={17} />
              Ca lâm sàng
            </button>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="stats-strip" aria-label="Thống kê kho tài liệu">
        <div className="stat-tile">
          <span className="stat-value yhct">
            300+ / 421+
          </span>
          <span className="stat-label">Vị thuốc Bensky / Huyệt WHO &amp; 3D</span>
        </div>
        <div className="stat-tile">
          <span className="stat-value yhhd">{YHHD_PATHOLOGY.length}</span>
          <span className="stat-label">Chuyên khảo bệnh học &amp; hướng dẫn BYT</span>
        </div>
        <div className="stat-tile">
          <span className="stat-value jade">{HERB_DRUG_INTERACTIONS.length}</span>
          <span className="stat-label">Cảnh báo tương tác Đông – Tây y</span>
        </div>
        <div className="stat-tile">
          <span className="stat-value">
            {masteredCards}/{FLASHCARDS.length}
          </span>
          <span className="stat-label">
            Thẻ đã ôn{bestQuizScore !== null ? ` · Cao nhất ${bestQuizScore}/${QUIZ_QUESTIONS.length}` : ''}
          </span>
        </div>
      </section>

      {/* Featured AI Teacher Strip */}
      <section className="home-teacher-strip" aria-label="AI Giảng sư Thầy Minh Y">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1, minWidth: 240 }}>
          <img
            src="/thay-minh-y.jpg"
            alt="Thầy Minh Y"
            className="teacher-avatar-sm"
          />
          <div>
            <div className="chip-row" style={{ marginBottom: 3 }}>
              <span className="tag tag-jade">Mới · Học theo mô hình Khai Tâm</span>
              <span className="tag">Chat &amp; Giọng nói</span>
            </div>
            <h3 style={{ fontSize: '1.12rem' }}>Học trực tiếp cùng Thầy Minh Y (AI)</h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
              Đặt câu hỏi bằng chữ hoặc micro để được giảng giải sâu sắc từ chính kho tài liệu YHCT &amp; YHHĐ — hoạt động cả offline lẫn với Gemini API tùy chọn.
            </p>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onNavigate('teacher')}
        >
          Vào lớp học ngay <ArrowRight size={15} />
        </button>
      </section>

      {/* Core Portals */}
      <div className="section-head">
        <h2>Khám phá 4 trụ cột học tập</h2>
      </div>
      <div className="grid-2">
        <button
          type="button"
          className="portal-card"
          onClick={() => onNavigate('yhct', { subTab: 'herbs' })}
        >
          <div className="portal-icon yhct">
            <Leaf size={20} />
          </div>
          <h3>Học viện Y học Cổ truyền (YHCT)</h3>
          <p>
            Tra cứu 32 vị thuốc (có Nam dược của Tuệ Tĩnh &amp; Lãn Ông), 20 phương thang phân tích Quân–Thần–Tá–Sứ,
            37 huyệt đạo chuẩn mã WHO, thiệt chẩn, 12 mạch điển hình và bảng đại kỵ Thập bát phản – Thập cửu úy.
          </p>
          <span className="portal-meta" style={{ color: 'var(--yhct-ink)' }}>
            Mở Kho YHCT <ArrowRight size={15} />
          </span>
        </button>

        <button
          type="button"
          className="portal-card"
          onClick={() => onNavigate('yhhd', { subTab: 'pathology' })}
        >
          <div className="portal-icon yhhd">
            <Stethoscope size={20} />
          </div>
          <h3>Phòng học Y học Hiện đại (YHHĐ)</h3>
          <p>
            Chẩn đoán &amp; phác đồ theo Bộ Y tế Việt Nam, VSH/VNHA 2024, QĐ 5481/QĐ-BYT, GINA/GOLD, KDIGO 2024;
            bảng xét nghiệm chuẩn, 10 nhóm thuốc trụ cột và cấp cứu phản vệ Thông tư 51/2017/TT-BYT.
          </p>
          <span className="portal-meta" style={{ color: 'var(--yhhd-ink)' }}>
            Mở Kho YHHĐ <ArrowRight size={15} />
          </span>
        </button>

        <button
          type="button"
          className="portal-card"
          onClick={() => onNavigate('integrative', { subTab: 'matrix' })}
        >
          <div className="portal-icon jade">
            <Layers size={20} />
          </div>
          <h3>Đối chiếu &amp; An toàn Đông – Tây y</h3>
          <p>
            Ma trận song chẩn 10 bệnh lý thường gặp tại Việt Nam, bộ tra cứu tương tác Thảo dược × Thuốc Tây y
            và danh mục {CLASSIC_BIBLIOGRAPHY.length} y thư – giáo trình kinh điển (gồm tủ sách <em>Y Học</em> của bạn).
          </p>
          <span className="portal-meta">
            Xem Ma trận &amp; Tương tác <ArrowRight size={15} />
          </span>
        </button>

        <button
          type="button"
          className="portal-card"
          onClick={() => onNavigate('diagrams')}
        >
          <div className="portal-icon amber">
            <Compass size={20} />
          </div>
          <h3>Sơ đồ Tương tác &amp; Bàn tính Lâm sàng</h3>
          <p>
            Sơ đồ Ngũ hành tương sinh – tương khắc bấm chọn trực quan, đồng hồ Tý Ngọ Lưu Chú 12 canh giờ theo giờ thực,
            tính BMI chuẩn châu Á (IDI/WPRO), eGFR (CKD-EPI 2021) và đổi đơn vị xét nghiệm.
          </p>
          <span className="portal-meta" style={{ color: 'var(--amber)' }}>
            Mở Công cụ trực quan <ArrowRight size={15} />
          </span>
        </button>
      </div>

      {/* Featured Curriculum Docs */}
      <div className="section-head">
        <h2>Tài liệu nền tảng mới biên soạn</h2>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => onNavigate('library')}
        >
          Xem tất cả ({documents.length}) <ArrowRight size={14} />
        </button>
      </div>
      <div className="grid-3">
        {featuredDocs.map((doc) => (
          <button
            key={doc.id}
            type="button"
            className="card card-interactive"
            onClick={() => onNavigate('library', { docId: doc.id })}
          >
            <div className="chip-row">
              <span
                className={`tag ${
                  doc.track === 'yhct'
                    ? 'tag-yhct'
                    : doc.track === 'yhhd'
                      ? 'tag-yhhd'
                      : doc.track === 'classic'
                        ? 'tag-amber'
                        : 'tag-jade'
                }`}
              >
                {doc.track === 'yhct'
                  ? 'YHCT'
                  : doc.track === 'yhhd'
                    ? 'YHHĐ'
                    : doc.track === 'classic'
                      ? 'Kinh điển'
                      : 'Tích hợp'}
              </span>
              <span className="tag">{doc.readMinutes} phút đọc</span>
            </div>
            <h3 style={{ fontSize: '1.03rem' }}>{doc.title}</h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', lineHeight: 1.55 }}>
              {doc.summary.length > 118 ? `${doc.summary.slice(0, 118)}…` : doc.summary}
            </p>
            <span style={{ marginTop: 'auto', fontSize: '0.78rem', color: 'var(--jade-ink)', fontWeight: 600 }}>
              {doc.category} · {doc.level}
            </span>
          </button>
        ))}
      </div>

      {/* Essential Classics Highlight + Safety Reminder */}
      <div className="section-head">
        <h2>Tủ sách kinh điển nên đọc trước</h2>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => onNavigate('integrative', { subTab: 'bibliography' })}
        >
          Toàn bộ {CLASSIC_BIBLIOGRAPHY.length} đầu sách <ArrowRight size={14} />
        </button>
      </div>
      <div className="grid-2">
        <div className="card">
          <div className="chip-row" style={{ marginBottom: 8 }}>
            <span className="tag tag-yhct">Kinh điển YHCT &amp; Nam dược</span>
          </div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.88rem', color: 'var(--ink-secondary)', lineHeight: 1.7 }}>
            <li><strong>Hoàng Đế Nội Kinh</strong> (Tố Vấn &amp; Linh Khu) — gốc rễ lý luận và châm cứu.</li>
            <li><strong>Thương Hàn Luận &amp; Kim Quỹ Yếu Lược</strong> — chuẩn mực Lý – Pháp – Phương – Dược.</li>
            <li><strong>Nam Dược Thần Hiệu</strong> (Tuệ Tĩnh) — “Nam dược trị Nam nhân”.</li>
            <li><strong>Hải Thượng Y Tông Tâm Lĩnh</strong> (Lê Hữu Trác) — 28 tập, y đức &amp; Y dương/âm án.</li>
          </ul>
        </div>
        <div className="card">
          <div className="chip-row" style={{ marginBottom: 8 }}>
            <span className="tag tag-yhhd">Kinh điển YHHĐ &amp; Phác đồ VN</span>
          </div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.88rem', color: 'var(--ink-secondary)', lineHeight: 1.7 }}>
            <li><strong>Guyton &amp; Hall</strong> — Sinh lý học nền tảng rõ ràng nhất.</li>
            <li><strong>Netter Atlas &amp; Bates</strong> — Giải phẫu an toàn &amp; kỹ năng khám lâm sàng.</li>
            <li><strong>Harrison’s Internal Medicine</strong> — chuẩn mực bệnh học nội khoa.</li>
            <li><strong>Phác đồ Bộ Y tế VN</strong> — TT 51/2017 (Phản vệ), QĐ 5481 (ĐTĐ típ 2), VSH/VNHA 2024.</li>
          </ul>
        </div>
      </div>

      <div className="callout callout-safety" style={{ marginTop: 24 }}>
        <div className="callout-title">
          <ShieldAlert size={15} />
          Nguyên tắc An toàn số 1 của Y Học Song Hành
        </div>
        <p>
          Trong mọi tình huống cấp cứu (đột quỵ BE-FAST, đau ngực nghi nhồi máu cơ tim, sốc phản vệ, sốt xuất huyết có dấu hiệu cảnh báo, xuất huyết tiêu hóa, bí tiểu kèm đau lưng),{' '}
          <strong>luôn ưu tiên xử trí cấp cứu YHHĐ và gọi 115 ngay lập tức</strong>. Bạn cũng có thể tự thêm giáo trình, bài giảng Markdown/TXT riêng vào mục Thư viện tài liệu.
        </p>
      </div>
    </div>
  );
}
