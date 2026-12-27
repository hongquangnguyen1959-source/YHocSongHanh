import { useState, useMemo, useEffect, lazy, Suspense } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, Search } from 'lucide-react';
import { YHCT_HERBS } from '../data/yhctHerbs';
import { YHCT_FORMULAS } from '../data/yhctFormulas';
import { YHCT_ACUPOINTS } from '../data/yhctAcupoints';
import { KEY_PULSES, THAP_BAT_PHAN, THAP_CUU_UY, TONGUE_GUIDE } from '../data/yhctSafety';

const LazyBenskyHerbs = lazy(() =>
  import('./ydaotoanthu/YhctExtraTabs').then((m) => ({ default: m.BenskyHerbsPanel }))
);
const LazyTcmSyndromes = lazy(() =>
  import('./ydaotoanthu/YhctExtraTabs').then((m) => ({ default: m.TcmSyndromesPanel }))
);

type YhctTab = 'herbs' | 'bensky' | 'formulas' | 'syndromes' | 'acupoints' | 'diagnostics' | 'safety';

interface YhctAtlasViewProps {
  initialTab?: string;
  initialQuery?: string;
}

export function YhctAtlasView({ initialTab, initialQuery }: YhctAtlasViewProps) {
  const [tab, setTab] = useState<YhctTab>((initialTab as YhctTab) || 'herbs');
  const [q, setQ] = useState(initialQuery || '');
  const [herbGroup, setHerbGroup] = useState('all');
  const [onlyNamDuoc, setOnlyNamDuoc] = useState(false);
  const [meridianFilter, setMeridianFilter] = useState('all');
  const [openFormula, setOpenFormula] = useState<string | null>(YHCT_FORMULAS[0].id);

  useEffect(() => {
    if (initialTab && ['herbs', 'bensky', 'formulas', 'syndromes', 'acupoints', 'diagnostics', 'safety'].includes(initialTab)) {
      setTab(initialTab as YhctTab);
    }
    if (initialQuery !== undefined) setQ(initialQuery);
  }, [initialTab, initialQuery]);

  const herbGroups = useMemo(() => ['all', ...Array.from(new Set(YHCT_HERBS.map((h) => h.group)))], []);
  const meridians = useMemo(() => ['all', ...Array.from(new Set(YHCT_ACUPOINTS.map((a) => a.meridian)))], []);

  const filteredHerbs = useMemo(() => {
    const lq = q.trim().toLowerCase();
    return YHCT_HERBS.filter((h) => {
      if (onlyNamDuoc && !h.isNamDuoc) return false;
      if (herbGroup !== 'all' && h.group !== herbGroup) return false;
      if (!lq) return true;
      return `${h.name} ${h.latin} ${h.group} ${h.congNang} ${h.chuTri} ${h.westNote}`.toLowerCase().includes(lq);
    });
  }, [q, herbGroup, onlyNamDuoc]);

  const filteredFormulas = useMemo(() => {
    const lq = q.trim().toLowerCase();
    return YHCT_FORMULAS.filter((f) => {
      if (!lq) return true;
      const ingText = f.ingredients.map((i) => i.herb).join(' ');
      return `${f.name} ${f.source} ${f.group} ${f.chuTri} ${f.congNang} ${ingText}`.toLowerCase().includes(lq);
    });
  }, [q]);

  const filteredAcupoints = useMemo(() => {
    const lq = q.trim().toLowerCase();
    return YHCT_ACUPOINTS.filter((a) => {
      if (meridianFilter !== 'all' && a.meridian !== meridianFilter) return false;
      if (!lq) return true;
      return `${a.code} ${a.name} ${a.meridian} ${a.location} ${a.indications} ${a.groupTags.join(' ')}`.toLowerCase().includes(lq);
    });
  }, [q, meridianFilter]);

  return (
    <div className="view-enter">
      <div className="page-header">
        <div>
          <div className="page-eyebrow yhct">Học Viện Đông Y</div>
          <h1 className="page-title">Y học cổ truyền (YHCT)</h1>
          <p className="page-desc">
            Tra cứu vị thuốc (tích hợp Nam dược &amp; cảnh báo dược lý Tây y), cổ phương Quân–Thần–Tá–Sứ,
            huyệt đạo WHO, thiệt – mạch chẩn và bảng đại kỵ Thập bát phản – Thập cửu úy.
          </p>
        </div>
      </div>

      <div className="tabs-bar">
        {[
          { id: 'herbs', label: `Vị thuốc (${YHCT_HERBS.length})` },
          { id: 'bensky', label: 'Dược điển Bensky (300+)' },
          { id: 'formulas', label: `Bài thuốc (${YHCT_FORMULAS.length})` },
          { id: 'syndromes', label: '16 Hội chứng YHCT' },
          { id: 'acupoints', label: `Huyệt đạo (${YHCT_ACUPOINTS.length})` },
          { id: 'diagnostics', label: 'Thiệt chẩn & Mạch chẩn' },
          { id: 'safety', label: 'Thập bát phản · Thập cửu úy' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            className={`tab-btn ${tab === t.id ? 'active-yhct' : ''}`}
            onClick={() => {
              setTab(t.id as YhctTab);
              setQ('');
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Herbs */}
      {tab === 'herbs' && (
        <>
          <div className="filter-bar">
            <div className="input-box">
              <Search size={16} />
              <input
                type="text"
                className="text-input"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Tìm tên vị thuốc, tên Latin, công năng hoặc tương tác..."
              />
            </div>
            <select className="select-input" value={herbGroup} onChange={(e) => setHerbGroup(e.target.value)}>
              {herbGroups.map((g) => (
                <option key={g} value={g}>
                  {g === 'all' ? 'Tất cả nhóm thuốc' : g}
                </option>
              ))}
            </select>
            <button
              type="button"
              className={`btn btn-sm ${onlyNamDuoc ? 'btn-yhct' : 'btn-secondary'}`}
              onClick={() => setOnlyNamDuoc((v) => !v)}
            >
              Nam dược Việt Nam
            </button>
          </div>

          <div className="grid-2">
            {filteredHerbs.map((h) => (
              <article key={h.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div>
                    <h3 style={{ fontSize: '1.16rem' }}>
                      {h.name} {h.hanzi && <span style={{ fontWeight: 400, color: 'var(--ink-muted)', fontSize: '0.96rem' }}>· {h.hanzi}</span>}
                    </h3>
                    <div style={{ fontSize: '0.78rem', fontStyle: 'italic', color: 'var(--ink-muted)' }}>{h.latin}</div>
                  </div>
                  <div className="chip-row" style={{ justifyContent: 'flex-end' }}>
                    <span className="tag tag-yhct">{h.group}</span>
                    {h.isNamDuoc && <span className="tag tag-ok">Nam dược</span>}
                    {h.dangerLevel === 'high' && <span className="tag tag-danger">Lưu ý cao</span>}
                  </div>
                </div>

                <div className="kv-grid">
                  <div><span className="kv-label">Tính vị</span>{h.tinhVi}</div>
                  <div><span className="kv-label">Quy kinh</span>{h.quyKinh}</div>
                  <div><span className="kv-label">Liều dùng tham khảo</span><span className="mono" style={{ fontSize: '0.82rem' }}>{h.lieuDung}</span></div>
                  <div><span className="kv-label">Phối ngũ</span>{h.phoiNgu}</div>
                </div>

                <div style={{ fontSize: '0.87rem', lineHeight: 1.56, marginTop: 4 }}>
                  <p><strong>Công năng:</strong> {h.congNang}</p>
                  <p style={{ marginTop: 4 }}><strong>Chủ trị:</strong> {h.chuTri}</p>
                </div>

                <div className="callout callout-safety" style={{ margin: '6px 0 0', padding: '9px 12px' }}>
                  <p style={{ fontSize: '0.81rem' }}><strong>Kiêng kỵ:</strong> {h.kiengKy}</p>
                </div>
                <div className="callout callout-bridge" style={{ margin: '2px 0 0', padding: '9px 12px' }}>
                  <p style={{ fontSize: '0.81rem' }}><strong>Ghi chú YHHĐ:</strong> {h.westNote}</p>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* Formulas */}
      {tab === 'formulas' && (
        <>
          <div className="filter-bar">
            <div className="input-box">
              <Search size={16} />
              <input
                type="text"
                className="text-input"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Tìm bài thuốc, xuất xứ, chứng bệnh hoặc tên vị thuốc thành phần..."
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredFormulas.map((f) => {
              const isOpen = openFormula === f.id;
              return (
                <div key={f.id} className="expand-card">
                  <button
                    type="button"
                    className="expand-trigger"
                    onClick={() => setOpenFormula(isOpen ? null : f.id)}
                  >
                    <div>
                      <div className="chip-row" style={{ marginBottom: 4 }}>
                        <span className="tag tag-yhct">{f.group}</span>
                        <span className="tag">{f.batPhap}</span>
                      </div>
                      <h3 style={{ fontSize: '1.16rem' }}>{f.name}</h3>
                      <p style={{ fontSize: '0.83rem', color: 'var(--ink-muted)', marginTop: 2 }}>{f.source} — {f.congNang}</p>
                    </div>
                    {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>

                  {isOpen && (
                    <div className="expand-body">
                      <p style={{ fontSize: '0.9rem', marginBottom: 10 }}><strong>Chủ trị:</strong> {f.chuTri}</p>

                      <div className="table-wrap">
                        <table>
                          <thead>
                            <tr>
                              <th>Vị thuốc</th>
                              <th>Vai trò</th>
                              <th>Liều tham khảo</th>
                              <th>Tác dụng trong phương</th>
                            </tr>
                          </thead>
                          <tbody>
                            {f.ingredients.map((ing, i) => (
                              <tr key={i}>
                                <td><strong>{ing.herb}</strong></td>
                                <td>
                                  <span className={`tag ${ing.role.startsWith('Quân') ? 'tag-yhct' : ing.role === 'Thần' ? 'tag-amber' : ''}`}>
                                    {ing.role}
                                  </span>
                                </td>
                                <td className="mono" style={{ fontSize: '0.82rem' }}>{ing.dose}</td>
                                <td>{ing.action}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="kv-grid" style={{ marginBottom: 10 }}>
                        <div><span className="kv-label">Gia giảm kinh điển</span>{f.giaGiam}</div>
                        <div><span className="kv-label">Liên hệ YHHĐ</span>{f.westCorrelation}</div>
                      </div>

                      <div className="callout callout-safety" style={{ marginBottom: 0 }}>
                        <div className="callout-title"><AlertTriangle size={14} /> Lưu ý an toàn &amp; Chống chỉ định</div>
                        <p>{f.safetyNote}</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Acupoints */}
      {tab === 'acupoints' && (
        <>
          <div className="filter-bar">
            <div className="input-box">
              <Search size={16} />
              <input
                type="text"
                className="text-input"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Tìm mã huyệt (LI4, ST36...), tên huyệt, đường kinh hoặc triệu chứng..."
              />
            </div>
            <select className="select-input" value={meridianFilter} onChange={(e) => setMeridianFilter(e.target.value)}>
              {meridians.map((m) => (
                <option key={m} value={m}>
                  {m === 'all' ? 'Tất cả đường kinh' : m}
                </option>
              ))}
            </select>
          </div>

          <div className="grid-2">
            {filteredAcupoints.map((a) => (
              <article key={a.code} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div>
                    <span className="mono" style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--yhct-ink)' }}>
                      {a.code}
                    </span>
                    <h3 style={{ fontSize: '1.16rem' }}>{a.name}</h3>
                    <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>{a.meridian}</div>
                  </div>
                  <div className="chip-row" style={{ justifyContent: 'flex-end' }}>
                    {a.pregnancyCaution && <span className="tag tag-danger">Kỵ thai kỳ</span>}
                    {a.groupTags.slice(0, 2).map((tg) => (
                      <span key={tg} className="tag tag-yhct">{tg}</span>
                    ))}
                  </div>
                </div>
                <p style={{ fontSize: '0.86rem' }}><strong>Vị trí:</strong> {a.location}</p>
                <p style={{ fontSize: '0.86rem' }}><strong>Công năng:</strong> {a.actions}</p>
                <p style={{ fontSize: '0.86rem' }}><strong>Chủ trị:</strong> {a.indications}</p>
                <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}><strong>Kỹ thuật:</strong> {a.technique}</p>
                <div className="callout callout-safety" style={{ margin: '4px 0 0', padding: '8px 11px' }}>
                  <p style={{ fontSize: '0.8rem' }}><strong>Chống chỉ định / Lưu ý:</strong> {a.contraindication}</p>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* Diagnostics: Tongue & Pulse */}
      {tab === 'diagnostics' && (
        <>
          <h2 style={{ fontSize: '1.3rem', marginBottom: 12 }}>Thiệt chẩn (Quan sát hình thái chất lưỡi &amp; rêu lưỡi)</h2>
          <div className="grid-3" style={{ marginBottom: 28 }}>
            {TONGUE_GUIDE.map((t, i) => (
              <div key={i} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'center', padding: '8px 0' }}>
                  <svg width="96" height="78" viewBox="0 0 96 78" aria-label={t.type}>
                    <path
                      d="M18,16 C18,6 78,6 78,16 L76,44 C76,66 62,72 48,72 C34,72 20,66 20,44 Z"
                      fill={t.color}
                      stroke="var(--border-strong)"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M28,22 C28,15 68,15 68,22 L66,44 C66,57 58,61 48,61 C38,61 30,57 30,44 Z"
                      fill={t.coat}
                      opacity="0.72"
                    />
                    <line x1="48" y1="16" x2="48" y2="54" stroke="rgba(90,40,40,0.22)" strokeWidth="1.5" />
                  </svg>
                </div>
                <h3 style={{ fontSize: '0.96rem' }}>{t.type}</h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>{t.meaning}</p>
              </div>
            ))}
          </div>

          <h2 style={{ fontSize: '1.3rem', marginBottom: 12 }}>12 loại mạch thường gặp nhất trên lâm sàng</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tên mạch</th>
                  <th>Nhóm</th>
                  <th>Cảm giác dưới ngón tay</th>
                  <th>Ý nghĩa YHCT</th>
                  <th>Liên hệ YHHĐ</th>
                </tr>
              </thead>
              <tbody>
                {KEY_PULSES.map((p) => (
                  <tr key={p.name}>
                    <td><strong>{p.name}</strong></td>
                    <td><span className="tag tag-yhct">{p.group}</span></td>
                    <td>{p.feel}</td>
                    <td>{p.meaning}</td>
                    <td>{p.westNote}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Safety: Thập bát phản & Thập cửu úy */}
      {tab === 'safety' && (
        <>
          <div className="callout callout-safety" style={{ marginBottom: 20 }}>
            <div className="callout-title"><AlertTriangle size={15} /> Quy tắc An toàn tối thượng trong phối ngũ Đông y</div>
            <p>
              Mọi người kê đơn YHCT phải thuộc lòng <strong>Thập bát phản (18 vị tương phản)</strong> và{' '}
              <strong>Thập cửu úy (19 vị tương úy)</strong>, đồng thời hỏi kỹ thuốc Tây bệnh nhân đang sử dụng và tiền sử mang thai.
            </p>
          </div>

          <h2 style={{ fontSize: '1.3rem', marginBottom: 12 }}>1. Thập bát phản (Không phối chung trong bài thuốc thường quy)</h2>
          <div className="grid-3" style={{ marginBottom: 26 }}>
            {THAP_BAT_PHAN.map((item) => (
              <div key={item.base} className="card">
                <span className="tag tag-danger" style={{ marginBottom: 8 }}>Đại kỵ tương phản</span>
                <h3 style={{ fontSize: '1.08rem', marginBottom: 8 }}>{item.base}</h3>
                <div className="chip-row" style={{ marginBottom: 10 }}>
                  {item.conflicts.map((c) => (
                    <span key={c} className="tag tag-yhct">{c}</span>
                  ))}
                </div>
                <p style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: '0.84rem', color: 'var(--ink-muted)', marginBottom: 6 }}>
                  “{item.verse}”
                </p>
                <p style={{ fontSize: '0.83rem', color: 'var(--ink-secondary)' }}>{item.note}</p>
              </div>
            ))}
          </div>

          <h2 style={{ fontSize: '1.3rem', marginBottom: 12 }}>2. Thập cửu úy (19 vị tương úy cần kiêng phối)</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Vị thuốc A</th>
                  <th>Quan hệ</th>
                  <th>Vị thuốc B (Kỵ / Úy)</th>
                </tr>
              </thead>
              <tbody>
                {THAP_CUU_UY.map((pair, idx) => (
                  <tr key={idx}>
                    <td><strong>{pair.a}</strong></td>
                    <td><span className="tag tag-amber">úy</span></td>
                    <td><strong>{pair.b}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {tab === 'bensky' && (
        <Suspense fallback={<div className="card" style={{ padding: 28, textAlign: 'center', color: 'var(--ink-muted)' }}>Đang nạp 300+ vị thuốc Dược điển Bensky…</div>}>
          <LazyBenskyHerbs initialQuery={q} />
        </Suspense>
      )}

      {tab === 'syndromes' && (
        <Suspense fallback={<div className="card" style={{ padding: 28, textAlign: 'center', color: 'var(--ink-muted)' }}>Đang nạp 16 hội chứng biện chứng YHCT…</div>}>
          <LazyTcmSyndromes initialQuery={q} />
        </Suspense>
      )}
    </div>
  );
}
