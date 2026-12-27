import { useState, useMemo, useEffect, lazy, Suspense } from 'react';
import { AlertTriangle, BookMarked, Search, ShieldCheck } from 'lucide-react';
import { CLASSIC_BIBLIOGRAPHY, INTEGRATIVE_BRIDGES } from '../data/integrativeMatrix';
import { HERB_DRUG_INTERACTIONS } from '../data/yhhdPharmacology';

const LazyInteractionChecker = lazy(() =>
  import('./ydaotoanthu/IntegrativeExtraTabs').then((m) => ({ default: m.InteractionCheckerPanel }))
);
const LazyBooksVault = lazy(() =>
  import('./ydaotoanthu/IntegrativeExtraTabs').then((m) => ({ default: m.MedicalBooksVaultPanel }))
);

type IntTab = 'matrix' | 'interactions' | 'checker' | 'bibliography' | 'vault81';

interface IntegrativeViewProps {
  initialTab?: string;
  initialQuery?: string;
}

export function IntegrativeView({ initialTab, initialQuery }: IntegrativeViewProps) {
  const [tab, setTab] = useState<IntTab>((initialTab as IntTab) || 'matrix');
  const [q, setQ] = useState(initialQuery || '');
  const [severityFilter, setSeverityFilter] = useState<'all' | 'Cao' | 'Trung bình' | 'Thận trọng'>('all');
  const [tierFilter, setTierFilter] = useState('all');
  const [onlyUserShelf, setOnlyUserShelf] = useState(false);

  useEffect(() => {
    if (initialTab && ['matrix', 'interactions', 'checker', 'bibliography', 'vault81'].includes(initialTab)) {
      setTab(initialTab as IntTab);
    }
    if (initialQuery !== undefined) setQ(initialQuery);
  }, [initialTab, initialQuery]);

  const filteredMatrix = useMemo(() => {
    const lq = q.trim().toLowerCase();
    return INTEGRATIVE_BRIDGES.filter((b) => {
      if (!lq) return true;
      return `${b.disease} ${b.yhctView.diseaseName} ${b.yhhdView.standardCare} ${b.yhctView.formulas.join(' ')} ${b.safeSynergy}`.toLowerCase().includes(lq);
    });
  }, [q]);

  const filteredInteractions = useMemo(() => {
    const lq = q.trim().toLowerCase();
    return HERB_DRUG_INTERACTIONS.filter((it) => {
      if (severityFilter !== 'all' && it.severity !== severityFilter) return false;
      if (!lq) return true;
      return `${it.herb} ${it.drug} ${it.mechanism} ${it.clinicalRisk} ${it.action}`.toLowerCase().includes(lq);
    });
  }, [q, severityFilter]);

  const bibTiers = useMemo(() => ['all', ...Array.from(new Set(CLASSIC_BIBLIOGRAPHY.map((b) => b.tier)))], []);
  const userShelfCount = useMemo(() => CLASSIC_BIBLIOGRAPHY.filter((b) => b.inUserShelf).length, []);

  const filteredBib = useMemo(() => {
    const lq = q.trim().toLowerCase();
    return CLASSIC_BIBLIOGRAPHY.filter((b) => {
      if (onlyUserShelf && !b.inUserShelf) return false;
      if (tierFilter !== 'all' && b.tier !== tierFilter) return false;
      if (!lq) return true;
      return `${b.title} ${b.author} ${b.tier} ${b.highlights} ${b.fileNote || ''}`.toLowerCase().includes(lq);
    });
  }, [q, tierFilter, onlyUserShelf]);

  return (
    <div className="view-enter">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Cầu Nối Lâm Sàng</div>
          <h1 className="page-title">Kết hợp Đông – Tây Y &amp; Y thư Kinh điển</h1>
          <p className="page-desc">
            Đối chiếu song chẩn 10 bệnh lý phổ biến tại Việt Nam, bộ kiểm tra tương tác giữa dược liệu YHCT và thuốc Tây y,
            cùng danh mục {CLASSIC_BIBLIOGRAPHY.length} y thư – giáo trình nền tảng ({userShelfCount} đầu sách từ thư mục <em>Y Học</em> của bạn).
          </p>
        </div>
      </div>

      <div className="tabs-bar">
        {[
          { id: 'matrix', label: `Ma trận Đông – Tây (${INTEGRATIVE_BRIDGES.length})` },
          { id: 'checker', label: 'Kiểm tra tương tác trực tiếp' },
          { id: 'interactions', label: `Bảng tương tác (${HERB_DRUG_INTERACTIONS.length})` },
          { id: 'bibliography', label: `Tủ sách & Y thư (${CLASSIC_BIBLIOGRAPHY.length})` },
          { id: 'vault81', label: 'Kho 81 Sách Y Đạo Toàn Thư' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            className={`tab-btn ${tab === t.id ? 'active' : ''}`}
            onClick={() => {
              setTab(t.id as IntTab);
              setQ('');
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'matrix' && (
        <>
          <div className="filter-bar">
            <div className="input-box">
              <Search size={16} />
              <input
                type="text"
                className="text-input"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Tìm bệnh lý (Tăng huyết áp, Đái tháo đường, Mất ngủ, Đau thần kinh tọa, IBS...)"
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {filteredMatrix.map((b) => (
              <article key={b.id} className="card">
                <h3 style={{ fontSize: '1.28rem', marginBottom: 4 }}>{b.disease}</h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                  Phạm trù YHCT tương ứng: <strong>{b.yhctView.diseaseName}</strong>
                </p>

                <div className="bridge-split">
                  <div className="bridge-pane yhhd">
                    <h4>Góc nhìn YHHĐ (Thực chứng)</h4>
                    <p style={{ fontSize: '0.85rem', marginBottom: 6 }}><strong>Chẩn đoán:</strong> {b.yhhdView.diagnosis}</p>
                    <p style={{ fontSize: '0.85rem', marginBottom: 6 }}><strong>Điều trị chuẩn:</strong> {b.yhhdView.standardCare}</p>
                    <p style={{ fontSize: '0.84rem' }}><strong>Theo dõi:</strong> {b.yhhdView.monitoring}</p>
                  </div>
                  <div className="bridge-pane yhct">
                    <h4>Góc nhìn YHCT (Biện chứng luận trị)</h4>
                    <p style={{ fontSize: '0.85rem', marginBottom: 5 }}><strong>Thể bệnh hay gặp:</strong> {b.yhctView.patterns.join('; ')}.</p>
                    <p style={{ fontSize: '0.85rem', marginBottom: 5 }}><strong>Bài thuốc tham khảo:</strong> {b.yhctView.formulas.join(' · ')}</p>
                    <p style={{ fontSize: '0.84rem' }}><strong>Huyệt đạo gợi ý:</strong> {b.yhctView.acupoints.join(' · ')}</p>
                  </div>
                </div>

                <div className="callout callout-key" style={{ marginTop: 12, marginBottom: 8 }}>
                  <div className="callout-title"><ShieldCheck size={14} /> Nguyên tắc phối hợp an toàn</div>
                  <p>{b.safeSynergy}</p>
                </div>

                <div className="callout callout-safety" style={{ margin: 0 }}>
                  <div className="callout-title"><AlertTriangle size={14} /> Cờ đỏ phải ưu tiên cấp cứu YHHĐ</div>
                  <p>{b.redFlags.join(' · ')}</p>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {tab === 'interactions' && (
        <>
          <div className="filter-bar">
            <div className="input-box">
              <Search size={16} />
              <input
                type="text"
                className="text-input"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Nhập tên vị thuốc (Đan sâm, Cam thảo, Ma hoàng...) hoặc thuốc Tây (Warfarin, Digoxin, Insulin...)"
              />
            </div>
            <select
              className="select-input"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as 'all' | 'Cao' | 'Trung bình' | 'Thận trọng')}
            >
              <option value="all">Mọi mức độ cảnh báo</option>
              <option value="Cao">Mức Cao</option>
              <option value="Trung bình">Mức Trung bình</option>
              <option value="Thận trọng">Thận trọng</option>
            </select>
          </div>

          <div className="grid-2">
            {filteredInteractions.map((it) => (
              <article key={it.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span
                    className={`tag ${
                      it.severity === 'Cao'
                        ? 'tag-danger'
                        : it.severity === 'Trung bình'
                          ? 'tag-amber'
                          : 'tag-yhhd'
                    }`}
                  >
                    Mức {it.severity}
                  </span>
                </div>
                <h3 style={{ fontSize: '1.06rem' }}>
                  <span style={{ color: 'var(--yhct-ink)' }}>{it.herb}</span>
                  <span style={{ color: 'var(--ink-muted)', margin: '0 6px' }}>×</span>
                  <span style={{ color: 'var(--yhhd-ink)' }}>{it.drug}</span>
                </h3>
                <p style={{ fontSize: '0.85rem' }}><strong>Cơ chế:</strong> {it.mechanism}</p>
                <p style={{ fontSize: '0.85rem' }}><strong>Nguy cơ lâm sàng:</strong> {it.clinicalRisk}</p>
                <div className="callout callout-key" style={{ margin: '4px 0 0', padding: '8px 11px' }}>
                  <p style={{ fontSize: '0.81rem' }}><strong>Khuyến nghị:</strong> {it.action}</p>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {tab === 'bibliography' && (
        <>
          <div className="filter-bar">
            <div className="input-box">
              <Search size={16} />
              <input
                type="text"
                className="text-input"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Tìm tên sách, tác giả (Nguyễn Thiên Quyến, Lê Quý Ngưu, Hoàng Duy Tân, Vương Văn Viễn...)"
              />
            </div>
            <select className="select-input" value={tierFilter} onChange={(e) => setTierFilter(e.target.value)}>
              {bibTiers.map((tr) => (
                <option key={tr} value={tr}>
                  {tr === 'all' ? 'Tất cả nhóm sách' : tr}
                </option>
              ))}
            </select>
            <button
              type="button"
              className={`btn btn-sm ${onlyUserShelf ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setOnlyUserShelf((v) => !v)}
            >
              Tủ sách Y Học của bạn ({userShelfCount})
            </button>
          </div>

          <div className="grid-2">
            {filteredBib.map((book) => (
              <article key={book.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="chip-row">
                  <span className={`tag ${book.track === 'yhct' ? 'tag-yhct' : book.track === 'yhhd' ? 'tag-yhhd' : 'tag-jade'}`}>
                    {book.tier}
                  </span>
                  <span className="tag">{book.era}</span>
                  {book.inUserShelf && <span className="tag tag-ok">Có trên máy bạn</span>}
                </div>
                <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: 7 }}>
                  <BookMarked size={17} color="var(--jade)" style={{ flexShrink: 0 }} />
                  <span>{book.title}</span>
                </h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}><strong>Tác giả / Đơn vị:</strong> {book.author}</p>
                <p style={{ fontSize: '0.87rem', lineHeight: 1.56 }}>{book.highlights}</p>
                {book.fileNote && (
                  <p className="mono" style={{ fontSize: '0.73rem', color: 'var(--ink-muted)', background: 'var(--bg-subtle)', padding: '5px 8px', borderRadius: 6 }}>
                    Tệp: {book.fileNote}
                  </p>
                )}
                <p style={{ fontSize: '0.82rem', color: 'var(--jade-ink)', marginTop: 'auto', paddingTop: 4 }}>
                  <strong>Gợi ý học:</strong> {book.studyTip}
                </p>
              </article>
            ))}
          </div>
        </>
      )}
      {tab === 'checker' && (
        <Suspense fallback={<div className="card" style={{ padding: 28, textAlign: 'center', color: 'var(--ink-muted)' }}>Đang khởi tạo bộ kiểm tra tương tác Đông – Tây y…</div>}>
          <LazyInteractionChecker />
        </Suspense>
      )}

      {tab === 'vault81' && (
        <Suspense fallback={<div className="card" style={{ padding: 28, textAlign: 'center', color: 'var(--ink-muted)' }}>Đang nạp kho 81 sách y học…</div>}>
          <LazyBooksVault />
        </Suspense>
      )}
    </div>
  );
}
