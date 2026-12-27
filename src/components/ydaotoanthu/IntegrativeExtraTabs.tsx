import { useState, useMemo } from 'react';
import { AlertTriangle, BookOpen, CheckCircle2, Search, ShieldAlert } from 'lucide-react';
import {
  analyzeHerbDrugInteractions,
  analyzeHerbHerbIncompatibilities,
  getDecoctionPreparationGuides,
  HERB_DRUG_RULES,
} from '../../utils/ydaotoanthu/herbDrugInteractions';
import { MEDICAL_BOOKS } from '../../data/ydaotoanthu/medicalBooks';

export function InteractionCheckerPanel() {
  const [herbText, setHerbText] = useState('Đan sâm, Cam thảo, Bán hạ');
  const [drugText, setDrugText] = useState('Warfarin, Furosemide');
  const [pregnant, setPregnant] = useState(false);

  const parsedHerbs = useMemo(
    () => herbText.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean),
    [herbText]
  );
  const parsedDrugs = useMemo(
    () => drugText.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean),
    [drugText]
  );

  const report = useMemo(
    () => analyzeHerbDrugInteractions(parsedHerbs, parsedDrugs),
    [parsedHerbs, parsedDrugs]
  );
  const herbIssues = useMemo(
    () => analyzeHerbHerbIncompatibilities(parsedHerbs, pregnant),
    [parsedHerbs, pregnant]
  );
  const decoctionGuides = useMemo(
    () => getDecoctionPreparationGuides(parsedHerbs),
    [parsedHerbs]
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ padding: 18 }}>
        <h3 style={{ fontSize: '1.1rem', marginBottom: 4 }}>Bộ Kiểm Tra Tương Tác Đông – Tây Y Tự Động</h3>
        <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginBottom: 12 }}>
          Dựa trên <strong>{HERB_DRUG_RULES.length} quy tắc dược lý</strong> (Dược thư Quốc gia VN, Stockley&apos;s, Katzung, Lexicomp, Dan Bensky),
          kèm kiểm tra <strong>Thập bát phản · Thập cửu úy · Thai kỳ</strong> và kỹ thuật sắc thuốc.
        </p>

        <div className="bridge-split" style={{ marginTop: 0 }}>
          <div>
            <label className="kv-label" htmlFor="checker-herbs">Vị thuốc / Thảo dược (ngăn cách dấu phẩy)</label>
            <textarea
              id="checker-herbs"
              className="textarea-input"
              style={{ minHeight: 72 }}
              value={herbText}
              onChange={(e) => setHerbText(e.target.value)}
              placeholder="Ví dụ: Đan sâm, Bạch quả, Cam thảo, Nhân sâm, Phụ tử..."
            />
          </div>
          <div>
            <label className="kv-label" htmlFor="checker-drugs">Thuốc Tây y / Hoạt chất (ngăn cách dấu phẩy)</label>
            <textarea
              id="checker-drugs"
              className="textarea-input"
              style={{ minHeight: 72 }}
              value={drugText}
              onChange={(e) => setDrugText(e.target.value)}
              placeholder="Ví dụ: Warfarin, Aspirin, Amlodipine, Metformin, Digoxin..."
            />
          </div>
        </div>

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 10, fontSize: '0.86rem', cursor: 'pointer' }}>
          <input type="checkbox" checked={pregnant} onChange={(e) => setPregnant(e.target.checked)} />
          Kiểm tra thêm danh sách dược liệu cấm kỵ cho <strong>phụ nữ có thai</strong>
        </label>
      </div>

      {/* Results Summary */}
      <div className="stats-strip">
        <div className="stat-card"><div className="stat-label">Nguy hiểm cao</div><div className="stat-value" style={{ color: 'var(--danger)' }}>{report.dangerCount}</div></div>
        <div className="stat-card"><div className="stat-label">Cảnh báo / Thận trọng</div><div className="stat-value" style={{ color: 'var(--amber)' }}>{report.warningCount}</div></div>
        <div className="stat-card"><div className="stat-label">Phản/Úy &amp; Thai kỳ</div><div className="stat-value" style={{ color: 'var(--yhct)' }}>{herbIssues.length}</div></div>
        <div className="stat-card"><div className="stat-label">Hiệp đồng / An toàn</div><div className="stat-value" style={{ color: 'var(--ok)' }}>{report.synergyCount + report.safeCount}</div></div>
      </div>

      {report.matches.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {report.matches.map((m, idx) => (
            <div
              key={`${m.herbName}-${m.drugName}-${idx}`}
              className="card"
              style={{
                padding: 16,
                borderLeft: `4px solid ${m.severity === 'danger' ? 'var(--danger)' : m.severity === 'warning' ? 'var(--amber)' : 'var(--ok)'}`,
              }}
            >
              <div className="chip-row" style={{ marginBottom: 4 }}>
                <span className={`tag ${m.severity === 'danger' ? 'tag-danger' : m.severity === 'warning' ? 'tag-amber' : 'tag-ok'}`}>
                  {m.severity === 'danger' ? 'Nguy hiểm' : m.severity === 'warning' ? 'Cảnh báo' : m.severity === 'synergy' ? 'Hiệp đồng' : 'An toàn'}
                </span>
                <strong>{m.herbName} × {m.drugName}</strong>
              </div>
              <p style={{ fontSize: '0.9rem', fontWeight: 600 }}>{m.title}</p>
              <p style={{ fontSize: '0.85rem', marginTop: 4 }}><strong>Cơ chế:</strong> {m.mechanism}</p>
              <p style={{ fontSize: '0.85rem', marginTop: 3 }}><strong>Nguy cơ:</strong> {m.clinicalRisk}</p>
              <p style={{ fontSize: '0.85rem', marginTop: 3, color: 'var(--jade-ink)' }}><strong>Khuyến nghị:</strong> {m.recommendation}</p>
              <p style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', marginTop: 4 }}>Nguồn: {m.evidenceSource}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="callout callout-key" style={{ margin: 0 }}>
          <div className="callout-title"><CheckCircle2 size={14} /> Chưa phát hiện tương tác trực tiếp</div>
          <p>{report.goldenRule}</p>
        </div>
      )}

      {herbIssues.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h4 style={{ fontSize: '1rem', color: 'var(--danger)' }}>
            <ShieldAlert size={16} style={{ verticalAlign: '-2px', marginRight: 6 }} />
            Cảnh báo Phối ngũ Đông Y &amp; Thai kỳ
          </h4>
          {herbIssues.map((it) => (
            <div key={it.id} className="callout callout-safety" style={{ margin: 0 }}>
              <div className="callout-title"><AlertTriangle size={14} /> {it.title}</div>
              <p><em>“{it.classicalVerse}”</em> — {it.explanation} <strong>Khuyến nghị:</strong> {it.recommendation}</p>
            </div>
          ))}
        </div>
      )}

      {decoctionGuides.length > 0 && (
        <div className="card" style={{ padding: 16 }}>
          <span className="kv-label">Lưu ý sắc thuốc đặc biệt cho các vị vừa nhập</span>
          <ul style={{ marginTop: 6, paddingLeft: 18, fontSize: '0.86rem', lineHeight: 1.6 }}>
            {decoctionGuides.map((g, i) => (
              <li key={i}><strong>{g.herbName} ({g.method}):</strong> {g.instruction}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function MedicalBooksVaultPanel() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');

  const cats = useMemo(
    () => Array.from(new Set(MEDICAL_BOOKS.map((b) => `${b.category}|${b.categoryLabel}`))),
    []
  );

  const filtered = useMemo(() => {
    const lq = q.trim().toLowerCase();
    return MEDICAL_BOOKS.filter((b) => {
      if (cat !== 'all' && b.category !== cat) return false;
      if (!lq) return true;
      return `${b.title} ${b.originalTitle || ''} ${b.author} ${b.summary} ${b.keyTopics.join(' ')}`
        .toLowerCase()
        .includes(lq);
    });
  }, [q, cat]);

  return (
    <div>
      <div className="filter-bar">
        <div className="input-box">
          <Search size={16} />
          <input
            type="text"
            className="text-input"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm trong 81 sách y học (Maciocia, Bensky, Guyton, Harrison, Đổng Thị, Nguyễn Tài Thu...)"
          />
        </div>
        <select className="select-input" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="all">Tất cả chuyên mục ({MEDICAL_BOOKS.length} sách)</option>
          {cats.map((c) => {
            const [id, label] = c.split('|');
            return <option key={id} value={id}>{label}</option>;
          })}
        </select>
      </div>
      <div className="grid-2">
        {filtered.map((b) => (
          <div key={b.id} className="card" style={{ padding: 16 }}>
            <div className="chip-row" style={{ marginBottom: 5 }}>
              <span className="tag tag-jade"><BookOpen size={11} /> {b.categoryLabel}</span>
              {b.publisherYear && <span className="tag">{b.publisherYear}</span>}
            </div>
            <h3 style={{ fontSize: '1.03rem' }}>{b.title}</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', marginTop: 2 }}>Tác giả: <strong>{b.author}</strong></p>
            <p style={{ fontSize: '0.85rem', marginTop: 6, lineHeight: 1.55 }}>{b.summary}</p>
            {b.featuredQuote && (
              <blockquote className="teacher-quote" style={{ fontSize: '0.84rem' }}>{b.featuredQuote}</blockquote>
            )}
            <div className="chip-row" style={{ marginTop: 6 }}>
              {b.keyTopics.slice(0, 4).map((t) => <span key={t} className="tag">{t}</span>)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
