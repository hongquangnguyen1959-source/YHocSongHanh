import { useState, useMemo, useEffect, lazy, Suspense } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, Search, ShieldAlert } from 'lucide-react';
import { EMERGENCY_TT51, LAB_REFERENCES, YHHD_PATHOLOGY } from '../data/yhhdPathology';
import { YHHD_DRUG_CLASSES } from '../data/yhhdPharmacology';

const LazyWesternDiseases = lazy(() =>
  import('./ydaotoanthu/YhhdExtraTabs').then((m) => ({ default: m.WesternDiseasesPanel }))
);
const LazyWesternDrugs = lazy(() =>
  import('./ydaotoanthu/YhhdExtraTabs').then((m) => ({ default: m.WesternDrugsPanel }))
);

type YhhdTab = 'pathology' | 'guyton_diseases' | 'labs' | 'drugs' | 'drug_db' | 'emergency';

interface YhhdClinicViewProps {
  initialTab?: string;
  initialQuery?: string;
}

export function YhhdClinicView({ initialTab, initialQuery }: YhhdClinicViewProps) {
  const [tab, setTab] = useState<YhhdTab>((initialTab as YhhdTab) || 'pathology');
  const [q, setQ] = useState(initialQuery || '');
  const [openId, setOpenId] = useState<string | null>(YHHD_PATHOLOGY[0].id);

  useEffect(() => {
    if (initialTab && ['pathology', 'guyton_diseases', 'labs', 'drugs', 'drug_db', 'emergency'].includes(initialTab)) {
      setTab(initialTab as YhhdTab);
    }
    if (initialQuery !== undefined) setQ(initialQuery);
  }, [initialTab, initialQuery]);

  const filteredPathology = useMemo(() => {
    const lq = q.trim().toLowerCase();
    return YHHD_PATHOLOGY.filter((p) => {
      if (!lq) return true;
      return `${p.name} ${p.icd10} ${p.specialty} ${p.definition} ${p.yhctCounterpart}`.toLowerCase().includes(lq);
    });
  }, [q]);

  const filteredLabs = useMemo(() => {
    const lq = q.trim().toLowerCase();
    return LAB_REFERENCES.filter((l) => {
      if (!lq) return true;
      return `${l.group} ${l.test} ${l.clinicalMeaning}`.toLowerCase().includes(lq);
    });
  }, [q]);

  const filteredDrugs = useMemo(() => {
    const lq = q.trim().toLowerCase();
    return YHHD_DRUG_CLASSES.filter((d) => {
      if (!lq) return true;
      return `${d.name} ${d.representatives} ${d.indications} ${d.herbAlerts}`.toLowerCase().includes(lq);
    });
  }, [q]);

  return (
    <div className="view-enter">
      <div className="page-header">
        <div>
          <div className="page-eyebrow yhhd">Khoa Học Thực Chứng</div>
          <h1 className="page-title">Y học hiện đại (YHHĐ)</h1>
          <p className="page-desc">
            Tổng hợp chuyên khảo bệnh học nội khoa chuẩn hướng dẫn Bộ Y tế Việt Nam &amp; quốc tế (VSH/VNHA, QĐ 5481/QĐ-BYT,
            GINA/GOLD, KDIGO 2024), chỉ số xét nghiệm, dược lý lâm sàng và cấp cứu phản vệ Thông tư 51/2017/TT-BYT.
          </p>
        </div>
      </div>

      <div className="tabs-bar">
        {[
          { id: 'pathology', label: `Bệnh học BYT (${YHHD_PATHOLOGY.length})` },
          { id: 'guyton_diseases', label: '24 Bệnh học Guyton & Dinh dưỡng' },
          { id: 'labs', label: `Xét nghiệm chuẩn (${LAB_REFERENCES.length})` },
          { id: 'drugs', label: `Nhóm dược lý (${YHHD_DRUG_CLASSES.length})` },
          { id: 'drug_db', label: '255 Thuốc Tây y' },
          { id: 'emergency', label: 'Cấp cứu & TT 51/2017' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            className={`tab-btn ${tab === t.id ? 'active-yhhd' : ''}`}
            onClick={() => {
              setTab(t.id as YhhdTab);
              setQ('');
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'pathology' && (
        <>
          <div className="filter-bar">
            <div className="input-box">
              <Search size={16} />
              <input
                type="text"
                className="text-input"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Tìm tên bệnh, mã ICD-10, chuyên khoa hoặc bệnh danh YHCT tương ứng..."
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredPathology.map((p) => {
              const isOpen = openId === p.id;
              return (
                <div key={p.id} className="expand-card">
                  <button
                    type="button"
                    className="expand-trigger"
                    onClick={() => setOpenId(isOpen ? null : p.id)}
                  >
                    <div>
                      <div className="chip-row" style={{ marginBottom: 4 }}>
                        <span className="tag tag-yhhd">{p.specialty}</span>
                        <span className="tag mono">{p.icd10}</span>
                        <span className="tag">{p.guideline}</span>
                      </div>
                      <h3 style={{ fontSize: '1.16rem' }}>{p.name}</h3>
                    </div>
                    {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>

                  {isOpen && (
                    <div className="expand-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      <p style={{ fontSize: '0.9rem', lineHeight: 1.6 }}>{p.definition}</p>

                      <div className="kv-grid">
                        <div>
                          <span className="kv-label">Tiêu chuẩn chẩn đoán</span>
                          <ul style={{ margin: '4px 0 0', paddingLeft: 18, lineHeight: 1.55 }}>
                            {p.diagnosisCriteria.map((c, i) => <li key={i}>{c}</li>)}
                          </ul>
                        </div>
                        <div>
                          <span className="kv-label">Cận lâm sàng cốt lõi</span>
                          <div className="chip-row" style={{ marginTop: 4 }}>
                            {p.keyLabs.map((lab, i) => <span key={i} className="tag">{lab}</span>)}
                          </div>
                        </div>
                      </div>

                      <div className="kv-grid">
                        <div>
                          <span className="kv-label">Điều trị đầu tay</span>
                          <ul style={{ margin: '4px 0 0', paddingLeft: 18, lineHeight: 1.55 }}>
                            {p.firstLineTreatment.map((tx, i) => <li key={i}>{tx}</li>)}
                          </ul>
                        </div>
                        <div>
                          <span className="kv-label">Thay đổi lối sống</span>
                          <ul style={{ margin: '4px 0 0', paddingLeft: 18, lineHeight: 1.55 }}>
                            {p.lifestyle.map((ls, i) => <li key={i}>{ls}</li>)}
                          </ul>
                        </div>
                      </div>

                      <div className="callout callout-classic" style={{ margin: 0, padding: '10px 13px' }}>
                        <p style={{ fontSize: '0.84rem' }}><strong>Đối chiếu phạm trù YHCT:</strong> {p.yhctCounterpart}</p>
                      </div>

                      <div className="callout callout-safety" style={{ margin: 0, padding: '10px 13px' }}>
                        <div className="callout-title"><AlertTriangle size={14} /> Dấu hiệu cờ đỏ cần cấp cứu ngay</div>
                        <ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: '0.84rem' }}>
                          {p.redFlags.map((rf, i) => <li key={i}>{rf}</li>)}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {tab === 'labs' && (
        <>
          <div className="filter-bar">
            <div className="input-box">
              <Search size={16} />
              <input
                type="text"
                className="text-input"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Tìm xét nghiệm (Hb, PLT, HbA1c, Creatinin, Kali, ALT, TSH...)"
              />
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nhóm</th>
                  <th>Xét nghiệm</th>
                  <th>Khoảng tham chiếu</th>
                  <th>Đơn vị</th>
                  <th>Ý nghĩa lâm sàng nhanh</th>
                </tr>
              </thead>
              <tbody>
                {filteredLabs.map((lab, i) => (
                  <tr key={i}>
                    <td><span className="tag tag-yhhd">{lab.group}</span></td>
                    <td><strong>{lab.test}</strong></td>
                    <td className="mono" style={{ fontSize: '0.82rem', whiteSpace: 'nowrap' }}>{lab.normalRange}</td>
                    <td className="mono" style={{ fontSize: '0.8rem' }}>{lab.unit}</td>
                    <td>{lab.clinicalMeaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'drugs' && (
        <>
          <div className="filter-bar">
            <div className="input-box">
              <Search size={16} />
              <input
                type="text"
                className="text-input"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Tìm nhóm thuốc, hoạt chất (Warfarin, Metformin, Losartan...) hoặc cảnh báo thảo dược..."
              />
            </div>
          </div>
          <div className="grid-2">
            {filteredDrugs.map((d) => (
              <article key={d.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span className="tag tag-yhhd" style={{ alignSelf: 'flex-start' }}>Nhóm thuốc trụ cột</span>
                <h3 style={{ fontSize: '1.1rem' }}>{d.name}</h3>
                <p className="mono" style={{ fontSize: '0.78rem', color: 'var(--yhhd-ink)' }}>{d.representatives}</p>
                <p style={{ fontSize: '0.86rem' }}><strong>Cơ chế:</strong> {d.mechanism}</p>
                <p style={{ fontSize: '0.86rem' }}><strong>Chỉ định:</strong> {d.indications}</p>
                <p style={{ fontSize: '0.85rem' }}><strong>Tác dụng phụ:</strong> {d.sideEffects}</p>
                <p style={{ fontSize: '0.85rem' }}><strong>Chống chỉ định:</strong> {d.contraindications}</p>
                <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}><strong>Theo dõi:</strong> {d.monitoring}</p>
                <div className="callout callout-safety" style={{ margin: '4px 0 0', padding: '8px 11px' }}>
                  <p style={{ fontSize: '0.81rem' }}><strong>Cảnh báo Đông – Tây:</strong> {d.herbAlerts}</p>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {tab === 'emergency' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="callout callout-safety">
            <div className="callout-title"><ShieldAlert size={16} /> {EMERGENCY_TT51.title}</div>
            <p>
              Phản vệ có thể đe dọa tính mạng chỉ trong vài phút sau tiêm/uống thuốc (cả thuốc Tây lẫn thuốc tiêm/sắc thảo dược!), thức ăn hoặc côn trùng đốt.{' '}
              <strong>Adrenalin tiêm bắp là thuốc đầu tay duy nhất cứu sống người bệnh!</strong>
            </p>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Mức độ</th>
                  <th>Dấu hiệu nhận diện</th>
                  <th>Xử trí khẩn</th>
                </tr>
              </thead>
              <tbody>
                {EMERGENCY_TT51.grades.map((g) => (
                  <tr key={g.grade}>
                    <td><strong>{g.grade}</strong></td>
                    <td>{g.signs}</td>
                    <td>{g.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid-2">
            <div className="card">
              <h3 style={{ fontSize: '1.12rem', marginBottom: 10 }}>Liều Adrenalin tiêm bắp chuẩn</h3>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.89rem', lineHeight: 1.7 }}>
                {EMERGENCY_TT51.adrenalinDose.map((line, i) => <li key={i}>{line}</li>)}
              </ul>
            </div>
            <div className="card">
              <h3 style={{ fontSize: '1.12rem', marginBottom: 10 }}>Ghi nhớ nhanh BE-FAST (Đột quỵ) &amp; CPR</h3>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.89rem', lineHeight: 1.7 }}>
                <li><strong>B (Balance):</strong> Mất thăng bằng đột ngột.</li>
                <li><strong>E (Eyes):</strong> Nhìn mờ / nhìn đôi.</li>
                <li><strong>F (Face):</strong> Méo miệng khi cười.</li>
                <li><strong>A (Arm):</strong> Một tay rũ xuống khi giơ hai tay.</li>
                <li><strong>S (Speech):</strong> Nói ngọng, không nói được.</li>
                <li><strong>T (Time):</strong> Gọi <strong>115</strong> ngay (giờ vàng rt-PA ≤ 4,5 giờ!).</li>
                <li><strong>CPR người lớn:</strong> Ép tim 100–120 lần/phút, sâu 5–6 cm, tỷ lệ 30:2.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
      {tab === 'guyton_diseases' && (
        <Suspense fallback={<div className="card" style={{ padding: 28, textAlign: 'center', color: 'var(--ink-muted)' }}>Đang nạp 24 bệnh học sinh lý Guyton &amp; dinh dưỡng…</div>}>
          <LazyWesternDiseases initialQuery={q} />
        </Suspense>
      )}

      {tab === 'drug_db' && (
        <Suspense fallback={<div className="card" style={{ padding: 28, textAlign: 'center', color: 'var(--ink-muted)' }}>Đang nạp cơ sở dữ liệu 255 thuốc Tây y…</div>}>
          <LazyWesternDrugs initialQuery={q} />
        </Suspense>
      )}
    </div>
  );
}
