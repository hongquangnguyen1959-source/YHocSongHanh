import { useState, useMemo, lazy, Suspense, useEffect } from 'react';
import { AlertTriangle, BookOpen, ChevronDown, ChevronUp, Scan, Search, Sparkles } from 'lucide-react';
import { COMPLETE_ACUPOINT_CLINICAL_DB } from '../data/ydaotoanthu/acupoints';
import {
  CLASSICAL_ACUPUNCTURE_PROTOCOLS,
  TUNG_APPENDICES,
  TUNG_FORMULAS,
  TUNG_POINTS,
  WHO_EXTRA_POINTS,
} from '../data/ydaotoanthu/tungPoints';
import {
  JIA_YI_CONTRAINDICATIONS,
  JIA_YI_JING_349_POINTS,
  JIA_YI_MERIDIAN_META,
  JIA_YI_QI_PRINCIPLES,
  JIA_YI_REGIONS,
  JIA_YI_TWELVE_VOLUMES,
} from '../data/ydaotoanthu/jiaYiJingData';

const LazyHuman3DViewer = lazy(() =>
  import('./ydaotoanthu/Human3DMeridianViewer').then((m) => ({
    default: m.Human3DMeridianViewer,
  }))
);

type AtlasTab = 'model3d' | 'who421' | 'tung' | 'jiayi';

interface Atlas3DViewProps {
  initialTab?: string;
  initialQuery?: string;
}

const MERIDIAN_PREFIXES = [
  'all', 'LU', 'LI', 'ST', 'SP', 'HT', 'SI', 'BL', 'KI', 'PC', 'TE', 'GB', 'LR', 'GV', 'CV', 'EX',
];

export function Atlas3DView({ initialTab, initialQuery }: Atlas3DViewProps) {
  const [tab, setTab] = useState<AtlasTab>(
    initialTab && ['model3d', 'who421', 'tung', 'jiayi'].includes(initialTab)
      ? (initialTab as AtlasTab)
      : 'model3d'
  );
  const [q, setQ] = useState(initialQuery || '');
  const [meridian, setMeridian] = useState('all');
  const [tungSub, setTungSub] = useState<'points' | 'formulas' | 'extra' | 'protocols' | 'appendices'>('points');
  const [tungZone, setTungZone] = useState('all');
  const [jiayiSub, setJiayiSub] = useState<'points' | 'safety' | 'qi' | 'volumes'>('points');
  const [jiayiRegion, setJiayiRegion] = useState('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [limit, setLimit] = useState(40);

  useEffect(() => {
    if (initialTab && ['model3d', 'who421', 'tung', 'jiayi'].includes(initialTab)) {
      setTab(initialTab as AtlasTab);
    }
    if (initialQuery !== undefined) setQ(initialQuery);
  }, [initialTab, initialQuery]);

  const isFileProtocol = typeof window !== 'undefined' && window.location.protocol === 'file:';

  const clinicalEntries = useMemo(
    () => Object.entries(COMPLETE_ACUPOINT_CLINICAL_DB),
    []
  );

  const filteredClinical = useMemo(() => {
    const lq = q.trim().toLowerCase();
    return clinicalEntries.filter(([code, p]) => {
      if (meridian !== 'all' && !code.startsWith(meridian)) return false;
      if (!lq) return true;
      return `${code} ${p.chineseName || ''} ${p.location} ${p.anatomy} ${p.actions} ${p.indications.join(' ')} ${p.specialRole}`
        .toLowerCase()
        .includes(lq);
    });
  }, [clinicalEntries, meridian, q]);

  const tungZones = useMemo(
    () => ['all', ...Array.from(new Set(TUNG_POINTS.map((p) => p.zone)))],
    []
  );

  const filteredTungPoints = useMemo(() => {
    const lq = q.trim().toLowerCase();
    return TUNG_POINTS.filter((p) => {
      if (tungZone !== 'all' && p.zone !== tungZone) return false;
      if (!lq) return true;
      return `${p.code} ${p.name} ${p.vietnameseName} ${p.chineseName} ${p.zone} ${p.location} ${p.indications.join(' ')} ${p.dongQiInstruction}`
        .toLowerCase()
        .includes(lq);
    });
  }, [tungZone, q]);

  const filteredTungFormulas = useMemo(() => {
    const lq = q.trim().toLowerCase();
    return TUNG_FORMULAS.filter((f) =>
      !lq ||
      `${f.category} ${f.diseaseName} ${f.mainPoints.join(' ')} ${f.clinicalNotes}`
        .toLowerCase()
        .includes(lq)
    );
  }, [q]);

  const filteredWhoExtra = useMemo(() => {
    const lq = q.trim().toLowerCase();
    return WHO_EXTRA_POINTS.filter((p) =>
      !lq ||
      `${p.code} ${p.name} ${p.region} ${p.location} ${p.actions} ${p.indications.join(' ')}`
        .toLowerCase()
        .includes(lq)
    );
  }, [q]);

  const filteredJiaYiPoints = useMemo(() => {
    const lq = q.trim().toLowerCase();
    return JIA_YI_JING_349_POINTS.filter((p) => {
      if (jiayiRegion !== 'all' && p.regionId !== jiayiRegion) return false;
      if (!lq) return true;
      return `${p.code} ${p.vietnameseName} ${p.chineseName} ${p.meridianName} ${p.location} ${p.actions} ${p.indications.join(' ')} ${p.safetyNote || ''}`
        .toLowerCase()
        .includes(lq);
    });
  }, [jiayiRegion, q]);

  return (
    <div className="view-enter">
      <div className="page-header">
        <div>
          <div className="page-eyebrow yhct">Y Đạo Toàn Thư · Mô Hình Giải Phẫu &amp; Châm Cứu 3D</div>
          <h1 className="page-title">Mô hình người 3D &amp; Huyệt đạo</h1>
          <p className="page-desc">
            Tích hợp từ <strong>Ydaotoanthu</strong>: cơ thể người 3D tương tác (da, bộ xương 242 xương, 14 tạng phủ thật,
            20 kinh mạch, kim châm 3D &amp; thước đồng thân thốn), <strong>{clinicalEntries.length} huyệt lâm sàng WHO</strong>,{' '}
            <strong>{TUNG_POINTS.length} Đổng Thị Kỳ Huyệt</strong> &amp; <strong>Châm Cứu Giáp Ất Kinh ({JIA_YI_JING_349_POINTS.length} huyệt cổ)</strong>.
          </p>
        </div>
      </div>

      <div className="tabs-bar">
        {[
          { id: 'model3d', label: 'Mô hình người 3D (20 Kinh mạch)' },
          { id: 'who421', label: `${clinicalEntries.length} Huyệt Lâm Sàng WHO` },
          { id: 'tung', label: `Đổng Thị Kỳ Huyệt (${TUNG_POINTS.length})` },
          { id: 'jiayi', label: `Giáp Ất Kinh (${JIA_YI_JING_349_POINTS.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            className={`tab-btn ${tab === t.id ? 'active-yhct' : ''}`}
            onClick={() => {
              setTab(t.id as AtlasTab);
              setQ('');
              setLimit(40);
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'model3d' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {isFileProtocol && (
            <div className="callout callout-safety" style={{ margin: 0 }}>
              <div className="callout-title"><AlertTriangle size={14} /> Lưu ý khi mở file HTML cục bộ</div>
              <p>
                Trình duyệt có thể chặn nạp file 3D <code>.glb</code> qua giao thức <code>file://</code>.
                Hãy dùng bản <strong>APK Android</strong> hoặc bản web để xoay mô hình da, xương 242 đốt và 14 tạng phủ 3D đầy đủ!
              </p>
            </div>
          )}
          <div className="atlas3d-frame">
            <Suspense
              fallback={
                <div className="card" style={{ padding: 48, textAlign: 'center', color: 'var(--ink-muted)' }}>
                  <Scan size={28} style={{ marginBottom: 10, color: 'var(--yhct)' }} />
                  <p style={{ fontWeight: 600 }}>Đang khởi tạo mô hình người 3D, bộ xương &amp; 20 đường kinh mạch…</p>
                  <p style={{ fontSize: '0.82rem', marginTop: 4 }}>Lần mở đầu có thể mất 2–4 giây để nạp dữ liệu GLB độ phân giải cao.</p>
                </div>
              }
            >
              <LazyHuman3DViewer />
            </Suspense>
          </div>
          <div className="callout callout-classic" style={{ margin: 0 }}>
            <div className="callout-title"><Sparkles size={14} /> Mẹo sử dụng mô hình 3D</div>
            <p>
              Kéo chuột / vuốt tay để xoay 360°, cuộn để phóng to sát huyệt. Bật/tắt lớp <strong>Da · Xương · Tạng Phủ · Dòng Khí · Kim Châm 3D · Thước Thốn</strong> trên thanh công cụ,
              nhấn kính lúp góc trái để tìm nhanh trong 460+ huyệt.
            </p>
          </div>
        </div>
      )}

      {tab === 'who421' && (
        <div>
          <div className="filter-bar">
            <div className="input-box">
              <Search size={16} />
              <input
                type="text"
                className="text-input"
                value={q}
                onChange={(e) => { setQ(e.target.value); setLimit(40); }}
                placeholder="Tìm mã huyệt (LU1, LI4, ST36, BL23, EX-HN3), giải phẫu, công năng, chủ trị..."
              />
            </div>
            <select className="select-input" value={meridian} onChange={(e) => { setMeridian(e.target.value); setLimit(40); }}>
              {MERIDIAN_PREFIXES.map((m) => (
                <option key={m} value={m}>
                  {m === 'all' ? 'Tất cả 14 kinh + Kỳ huyệt' : `${m} — ${JIA_YI_MERIDIAN_META[m]?.shortName || 'Kỳ huyệt ngoài kinh'}`}
                </option>
              ))}
            </select>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', marginBottom: 12 }}>
            Tìm thấy <strong>{filteredClinical.length}</strong> huyệt (đang hiển thị {Math.min(limit, filteredClinical.length)}).
          </p>
          <div className="grid-2">
            {filteredClinical.slice(0, limit).map(([code, p]) => (
              <div key={code} className="card" style={{ padding: 16 }}>
                <div className="chip-row" style={{ marginBottom: 6 }}>
                  <span className="tag tag-yhct mono">{code}</span>
                  {p.chineseName && <span className="tag">{p.chineseName}</span>}
                  {p.specialRole && <span className="tag tag-jade">{p.specialRole}</span>}
                </div>
                <div className="kv-grid" style={{ gridTemplateColumns: '1fr', gap: 6 }}>
                  <div><span className="kv-label">Định vị chuẩn WHO</span>{p.location}</div>
                  <div><span className="kv-label">Giải phẫu lâm sàng</span>{p.anatomy}</div>
                  <div><span className="kv-label">Độ sâu &amp; An toàn</span>{p.depth}</div>
                  <div><span className="kv-label">Công năng</span>{p.actions}</div>
                  <div><span className="kv-label">Chủ trị</span>{p.indications.join('; ')}</div>
                </div>
              </div>
            ))}
          </div>
          {filteredClinical.length > limit && (
            <div style={{ textAlign: 'center', marginTop: 18 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setLimit((v) => v + 40)}>
                Xem thêm huyệt ({filteredClinical.length - limit} còn lại)
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'tung' && (
        <div>
          <div className="chip-row" style={{ marginBottom: 14 }}>
            {[
              { id: 'points', label: `Huyệt Đổng Thị (${TUNG_POINTS.length})` },
              { id: 'formulas', label: `Phương huyệt (${TUNG_FORMULAS.length})` },
              { id: 'extra', label: `Kỳ huyệt WHO (${WHO_EXTRA_POINTS.length})` },
              { id: 'protocols', label: `Cổ phương châm cứu (${CLASSICAL_ACUPUNCTURE_PROTOCOLS.length})` },
              { id: 'appendices', label: `Phụ lục (${TUNG_APPENDICES.length})` },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                className={`tab-btn ${tungSub === st.id ? 'active' : ''}`}
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                onClick={() => { setTungSub(st.id as typeof tungSub); setLimit(30); }}
              >
                {st.label}
              </button>
            ))}
          </div>

          {tungSub === 'points' && (
            <>
              <div className="filter-bar">
                <div className="input-box">
                  <Search size={16} />
                  <input
                    type="text"
                    className="text-input"
                    value={q}
                    onChange={(e) => { setQ(e.target.value); setLimit(30); }}
                    placeholder="Tìm mã (11.01, 22.05 Linh Cốt, 77.01 Chính Cân), bệnh lý, vùng..."
                  />
                </div>
                <select className="select-input" value={tungZone} onChange={(e) => { setTungZone(e.target.value); setLimit(30); }}>
                  {tungZones.map((z) => (
                    <option key={z} value={z}>{z === 'all' ? 'Tất cả 10 Khu + Bộ vị' : z}</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {filteredTungPoints.slice(0, limit).map((p) => {
                  const isOpen = expandedId === p.id;
                  return (
                    <div key={p.id} className="expand-card">
                      <button type="button" className="expand-trigger" onClick={() => setExpandedId(isOpen ? null : p.id)}>
                        <div>
                          <div className="chip-row" style={{ marginBottom: 4 }}>
                            <span className="tag tag-yhct mono">ĐT {p.code}</span>
                            <span className="tag">{p.zone}</span>
                            {p.chineseName && <span className="tag">{p.chineseName}</span>}
                          </div>
                          <strong style={{ fontSize: '1.02rem' }}>{p.vietnameseName || p.name}</strong>
                          <p style={{ fontSize: '0.83rem', color: 'var(--ink-muted)', marginTop: 2 }}>
                            {p.indications.slice(0, 4).join(' · ')}
                          </p>
                        </div>
                        {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </button>
                      {isOpen && (
                        <div className="expand-body">
                          <div className="kv-grid" style={{ gridTemplateColumns: '1fr', gap: 8 }}>
                            <div><span className="kv-label">Vị trí &amp; Cách lấy huyệt</span>{p.location}</div>
                            <div><span className="kv-label">Giải phẫu &amp; Quy kinh</span>{p.anatomy}</div>
                            <div><span className="kv-label">Chủ trị</span>{p.indications.join('; ')}</div>
                            <div><span className="kv-label">Châm pháp</span>{p.needlingMethod}</div>
                            <div><span className="kv-label">Động khí &amp; Phối huyệt kinh nghiệm</span>{p.dongQiInstruction}</div>
                            <div><span className="kv-label">Cơ chế thần kinh YHHĐ</span>{p.westernMechanism}</div>
                            {p.contraindications && (
                              <div className="callout callout-safety" style={{ margin: 0 }}>
                                <div className="callout-title"><AlertTriangle size={13} /> Chống chỉ định</div>
                                <p>{p.contraindications}</p>
                              </div>
                            )}
                            <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>Nguồn: {p.sourceBook}</div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {filteredTungPoints.length > limit && (
                <div style={{ textAlign: 'center', marginTop: 18 }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setLimit((v) => v + 30)}>
                    Xem thêm Đổng Thị ({filteredTungPoints.length - limit} còn lại)
                  </button>
                </div>
              )}
            </>
          )}

          {tungSub === 'formulas' && (
            <>
              <div className="filter-bar">
                <div className="input-box">
                  <Search size={16} />
                  <input type="text" className="text-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm tên bệnh hoặc huyệt trong phương Đổng Thị..." />
                </div>
              </div>
              <div className="grid-2">
                {filteredTungFormulas.map((f) => (
                  <div key={f.id} className="card" style={{ padding: 16 }}>
                    <span className="tag tag-jade">{f.category}</span>
                    <h3 style={{ fontSize: '1.05rem', marginTop: 6 }}>{f.diseaseName}</h3>
                    <div className="kv-grid" style={{ gridTemplateColumns: '1fr', gap: 6 }}>
                      <div><span className="kv-label">Chủ huyệt</span>{f.mainPoints.join(' · ')}</div>
                      {f.adjunctPoints?.length ? <div><span className="kv-label">Phối huyệt</span>{f.adjunctPoints.join(' · ')}</div> : null}
                      {f.bloodlettingPoints?.length ? <div><span className="kv-label">Chích lể / Xuất huyết</span>{f.bloodlettingPoints.join(' · ')}</div> : null}
                      <div><span className="kv-label">Động khí châm pháp</span>{f.dongQiMethod}</div>
                      <div><span className="kv-label">Ghi chú lâm sàng</span>{f.clinicalNotes}</div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {tungSub === 'extra' && (
            <>
              <div className="filter-bar">
                <div className="input-box">
                  <Search size={16} />
                  <input type="text" className="text-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm Kỳ huyệt WHO (EX-HN, EX-UE, EX-LE)..." />
                </div>
              </div>
              <div className="grid-2">
                {filteredWhoExtra.map((p) => (
                  <div key={p.id} className="card" style={{ padding: 16 }}>
                    <div className="chip-row" style={{ marginBottom: 4 }}>
                      <span className="tag tag-yhct mono">{p.code}</span>
                      <span className="tag">{p.region}</span>
                    </div>
                    <h3 style={{ fontSize: '1rem' }}>{p.name}</h3>
                    <div className="kv-grid" style={{ gridTemplateColumns: '1fr', gap: 5 }}>
                      <div><span className="kv-label">Vị trí</span>{p.location}</div>
                      <div><span className="kv-label">Công năng</span>{p.actions}</div>
                      <div><span className="kv-label">Chủ trị</span>{p.indications.join('; ')}</div>
                      <div><span className="kv-label">Châm pháp</span>{p.needling}</div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {tungSub === 'protocols' && (
            <div className="grid-2">
              {CLASSICAL_ACUPUNCTURE_PROTOCOLS.map((c) => (
                <div key={c.id} className="card" style={{ padding: 16 }}>
                  <div className="chip-row" style={{ marginBottom: 4 }}>
                    <span className="tag tag-amber">{c.category}</span>
                    <span className="tag">{c.source}</span>
                  </div>
                  <h3 style={{ fontSize: '1.02rem' }}>{c.title}</h3>
                  <div className="kv-grid" style={{ gridTemplateColumns: '1fr', gap: 5 }}>
                    <div><span className="kv-label">Biện chứng</span>{c.syndrome}</div>
                    <div><span className="kv-label">Huyệt chính</span>{c.mainPoints.join(' · ')}</div>
                    <div><span className="kv-label">Gia giảm theo thể</span>{c.customPointsByType.join('; ')}</div>
                    <div><span className="kv-label">Kỹ thuật mãng châm / thủ pháp</span>{c.mangChamTechnique}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tungSub === 'appendices' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {TUNG_APPENDICES.map((a) => (
                <div key={a.id} className="card" style={{ padding: 18 }}>
                  <h3 style={{ fontSize: '1.08rem' }}><BookOpen size={15} style={{ verticalAlign: '-2px', marginRight: 6 }} />{a.title}</h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--ink-muted)', marginTop: 4 }}>{a.summary}</p>
                  <ul style={{ marginTop: 8, paddingLeft: 20, fontSize: '0.88rem', lineHeight: 1.65 }}>
                    {a.content.map((line, idx) => <li key={idx} style={{ marginBottom: 4 }}>{line}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'jiayi' && (
        <div>
          <div className="chip-row" style={{ marginBottom: 14 }}>
            {[
              { id: 'points', label: `349 Huyệt theo vùng (${JIA_YI_JING_349_POINTS.length})` },
              { id: 'safety', label: `Cấm kỵ Châm / Cứu (${JIA_YI_CONTRAINDICATIONS.length})` },
              { id: 'qi', label: `Nguyên lý Đắc Khí (${JIA_YI_QI_PRINCIPLES.length})` },
              { id: 'volumes', label: `12 Quyển Giáp Ất Kinh (${JIA_YI_TWELVE_VOLUMES.length})` },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                className={`tab-btn ${jiayiSub === st.id ? 'active' : ''}`}
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                onClick={() => { setJiayiSub(st.id as typeof jiayiSub); setLimit(40); }}
              >
                {st.label}
              </button>
            ))}
          </div>

          {jiayiSub === 'points' && (
            <>
              <div className="filter-bar">
                <div className="input-box">
                  <Search size={16} />
                  <input type="text" className="text-input" value={q} onChange={(e) => { setQ(e.target.value); setLimit(40); }} placeholder="Tìm huyệt trong Châm Cứu Giáp Ất Kinh..." />
                </div>
                <select className="select-input" value={jiayiRegion} onChange={(e) => { setJiayiRegion(e.target.value); setLimit(40); }}>
                  <option value="all">Tất cả 8 vùng cơ thể</option>
                  {JIA_YI_REGIONS.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                </select>
              </div>
              <div className="grid-2">
                {filteredJiaYiPoints.slice(0, limit).map((p) => (
                  <div key={p.code} className="card" style={{ padding: 16 }}>
                    <div className="chip-row" style={{ marginBottom: 4 }}>
                      <span className="tag tag-yhct mono">{p.code}</span>
                      <span className="tag">{p.meridianCode}</span>
                      <span className="tag">{p.symmetry}</span>
                      {p.safetyFlag !== 'normal' && <span className="tag tag-danger">Cấm kỵ / Thận trọng</span>}
                    </div>
                    <h3 style={{ fontSize: '1.02rem' }}>{p.vietnameseName} <span style={{ color: 'var(--ink-muted)', fontWeight: 400 }}>{p.chineseName}</span></h3>
                    <div className="kv-grid" style={{ gridTemplateColumns: '1fr', gap: 5 }}>
                      <div><span className="kv-label">Vị trí ({p.regionLabel})</span>{p.location}</div>
                      <div><span className="kv-label">Châm cứu cổ pháp</span>{p.depth} · Lưu kim: {p.classicalRetainBreath} · Cứu: {p.classicalMoxaCones}</div>
                      <div><span className="kv-label">Chủ trị</span>{p.indications.join('; ')}</div>
                      {p.safetyNote && <div style={{ color: 'var(--danger)', fontSize: '0.84rem' }}><strong>Lưu ý cổ điển:</strong> {p.safetyNote}</div>}
                    </div>
                  </div>
                ))}
              </div>
              {filteredJiaYiPoints.length > limit && (
                <div style={{ textAlign: 'center', marginTop: 18 }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setLimit((v) => v + 40)}>
                    Xem thêm ({filteredJiaYiPoints.length - limit} huyệt còn lại)
                  </button>
                </div>
              )}
            </>
          )}

          {jiayiSub === 'safety' && (
            <div className="grid-2">
              {JIA_YI_CONTRAINDICATIONS.map((c) => (
                <div key={`${c.code}-${c.category}`} className="card" style={{ padding: 16, borderLeft: '3px solid var(--danger)' }}>
                  <div className="chip-row" style={{ marginBottom: 4 }}>
                    <span className="tag tag-danger mono">{c.code}</span>
                    <span className="tag">{c.meridian}</span>
                  </div>
                  <h3 style={{ fontSize: '1rem' }}>{c.name} <span style={{ color: 'var(--ink-muted)', fontWeight: 400 }}>{c.chineseName}</span></h3>
                  <p style={{ fontSize: '0.86rem', marginTop: 5 }}><strong>Quy tắc cổ:</strong> {c.classicalRule}</p>
                  <p style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)', marginTop: 4 }}><strong>Giải phẫu YHHĐ:</strong> {c.modernAnatomyReason}</p>
                </div>
              ))}
            </div>
          )}

          {jiayiSub === 'qi' && (
            <div className="grid-2">
              {JIA_YI_QI_PRINCIPLES.map((qi) => (
                <div key={qi.id} className="card" style={{ padding: 16 }}>
                  <h3 style={{ fontSize: '1.05rem' }}>{qi.name} <span style={{ color: 'var(--ink-muted)', fontWeight: 400 }}>{qi.hanName}</span></h3>
                  <blockquote className="teacher-quote">{qi.coreQuote}</blockquote>
                  <p style={{ fontSize: '0.86rem' }}><strong>Kỹ thuật:</strong> {qi.technique}</p>
                  <p style={{ fontSize: '0.86rem', marginTop: 4 }}><strong>Ứng dụng:</strong> {qi.clinicalApplication}</p>
                </div>
              ))}
            </div>
          )}

          {jiayiSub === 'volumes' && (
            <div className="grid-2">
              {JIA_YI_TWELVE_VOLUMES.map((v) => (
                <div key={v.volume} className="card" style={{ padding: 16 }}>
                  <div className="chip-row" style={{ marginBottom: 4 }}>
                    <span className="tag tag-amber">Quyển {v.volume}</span>
                    <span className="tag">{v.hanTitle}</span>
                  </div>
                  <h3 style={{ fontSize: '1.02rem' }}>{v.title}</h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', marginTop: 4 }}>{v.summary}</p>
                  <ul style={{ marginTop: 6, paddingLeft: 18, fontSize: '0.84rem', lineHeight: 1.55 }}>
                    {v.highlights.map((h, i) => <li key={i}>{h}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
