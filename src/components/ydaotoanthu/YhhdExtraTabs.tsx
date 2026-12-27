import { useState, useMemo } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, Search } from 'lucide-react';
import { WESTERN_DISEASES } from '../../data/ydaotoanthu/westernDiseases';
import { WESTERN_DRUGS_DATABASE } from '../../data/ydaotoanthu/westernDrugs';

export function WesternDiseasesPanel({ initialQuery = '' }: { initialQuery?: string }) {
  const [q, setQ] = useState(initialQuery);
  const [openId, setOpenId] = useState<string | null>(WESTERN_DISEASES[0]?.id || null);

  const filtered = useMemo(() => {
    const lq = q.trim().toLowerCase();
    return WESTERN_DISEASES.filter((d) =>
      !lq ||
      `${d.nameVi} ${d.nameEn} ${d.icd10} ${d.tcmSyndromeCorrespondence} ${d.guytonPhysiology.system} ${d.guytonPhysiology.cellularHemodynamicMechanism}`
        .toLowerCase()
        .includes(lq)
    );
  }, [q]);

  return (
    <div>
      <div className="filter-bar">
        <div className="input-box">
          <Search size={16} />
          <input type="text" className="text-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm 24 bệnh học YHHĐ (ICD-10, gốc từ Hy Lạp–Latin, sinh lý Guyton, dinh dưỡng)..." />
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.map((d) => {
          const isOpen = openId === d.id;
          return (
            <div key={d.id} className="expand-card">
              <button type="button" className="expand-trigger" onClick={() => setOpenId(isOpen ? null : d.id)}>
                <div>
                  <div className="chip-row" style={{ marginBottom: 4 }}>
                    <span className="tag tag-yhhd mono">{d.icd10}</span>
                    <span className="tag">{d.nameEn}</span>
                    <span className="tag tag-yhct">{d.tcmSyndromeCorrespondence.split('/')[0]}</span>
                  </div>
                  <strong style={{ fontSize: '1.08rem' }}>{d.nameVi}</strong>
                  <p style={{ fontSize: '0.83rem', color: 'var(--ink-muted)', marginTop: 2 }}>
                    {d.guytonPhysiology.system}
                  </p>
                </div>
                {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>
              {isOpen && (
                <div className="expand-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div>
                    <span className="kv-label">Giải nghĩa thuật ngữ y khoa (Hy Lạp – Latin)</span>
                    <div className="chip-row" style={{ marginTop: 4 }}>
                      {d.medicalRoots.map((r, i) => (
                        <span key={i} className="tag" title={r.etymology}>
                          <strong>{r.term}</strong>: {r.meaning}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="bridge-split">
                    <div className="bridge-pane yhhd">
                      <h4>Sinh lý bệnh (Guyton &amp; Hall)</h4>
                      <p style={{ fontSize: '0.84rem' }}>{d.guytonPhysiology.homeostasisDisruption}</p>
                      <p style={{ fontSize: '0.84rem', marginTop: 6 }}>{d.guytonPhysiology.cellularHemodynamicMechanism}</p>
                    </div>
                    <div className="bridge-pane yhct">
                      <h4>Dinh dưỡng lâm sàng &amp; Đối chiếu YHCT</h4>
                      <p style={{ fontSize: '0.84rem' }}><strong>Thể bệnh tương ứng:</strong> {d.tcmSyndromeCorrespondence}</p>
                      <p style={{ fontSize: '0.84rem', marginTop: 4 }}><strong>Nên ăn:</strong> {d.essentialsOfNutrition.foodsToPrioritize.join('; ')}</p>
                      <p style={{ fontSize: '0.84rem', marginTop: 4 }}><strong>Cần tránh:</strong> {d.essentialsOfNutrition.foodsToAvoid.join('; ')}</p>
                    </div>
                  </div>
                  <div className="table-wrap" style={{ margin: 0 }}>
                    <table>
                      <thead><tr><th>Chỉ số lâm sàng</th><th>Bình thường</th><th>Ngưỡng nguy kịch</th></tr></thead>
                      <tbody>
                        {d.guytonPhysiology.clinicalParameters.map((cp, i) => (
                          <tr key={i}>
                            <td><strong>{cp.name}</strong></td>
                            <td className="mono">{cp.normalRange}</td>
                            <td style={{ color: 'var(--danger)' }}>{cp.criticalWarning}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {d.essentialsOfNutrition.drugNutrientInteractions.length > 0 && (
                    <div className="callout callout-bridge" style={{ margin: 0 }}>
                      <div className="callout-title">Tương tác Thuốc – Dinh dưỡng</div>
                      <p>{d.essentialsOfNutrition.drugNutrientInteractions.join(' · ')}</p>
                    </div>
                  )}
                  <div className="callout callout-safety" style={{ margin: 0 }}>
                    <div className="callout-title"><AlertTriangle size={14} /> Dấu hiệu Cờ đỏ cần cấp cứu ngay</div>
                    <p>{d.redFlags.join(' · ')}</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function WesternDrugsPanel({ initialQuery = '' }: { initialQuery?: string }) {
  const [q, setQ] = useState(initialQuery);
  const [cat, setCat] = useState('all');
  const [limit, setLimit] = useState(30);

  const cats = useMemo(
    () => Array.from(new Set(WESTERN_DRUGS_DATABASE.map((d) => `${d.category}|${d.categoryName}`))).sort(),
    []
  );

  const filtered = useMemo(() => {
    const lq = q.trim().toLowerCase();
    return WESTERN_DRUGS_DATABASE.filter((d) => {
      if (cat !== 'all' && d.category !== cat) return false;
      if (!lq) return true;
      return `${d.activeIngredient} ${d.groupName} ${d.categoryName} ${d.commonBrandNames.join(' ')} ${d.indications.join(' ')} ${d.mechanismOfAction}`
        .toLowerCase()
        .includes(lq);
    });
  }, [q, cat]);

  return (
    <div>
      <div className="filter-bar">
        <div className="input-box">
          <Search size={16} />
          <input type="text" className="text-input" value={q} onChange={(e) => { setQ(e.target.value); setLimit(30); }} placeholder="Tìm hoạt chất, biệt dược (Panadol, Amlodipine, Amoxicillin, Insulin...), nhóm thuốc..." />
        </div>
        <select className="select-input" value={cat} onChange={(e) => { setCat(e.target.value); setLimit(30); }}>
          <option value="all">Tất cả 10 nhóm (A–J)</option>
          {cats.map((c) => {
            const [code, label] = c.split('|');
            return <option key={code} value={code}>{label}</option>;
          })}
        </select>
      </div>
      <p style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', marginBottom: 12 }}>
        Tìm thấy <strong>{filtered.length}</strong> hoạt chất từ kho dữ liệu Dược thư Quốc gia &amp; Quốc tế (đang hiện {Math.min(limit, filtered.length)}).
      </p>
      <div className="grid-2">
        {filtered.slice(0, limit).map((d) => (
          <div key={d.id} className="card" style={{ padding: 16 }}>
            <div className="chip-row" style={{ marginBottom: 5 }}>
              <span className="tag tag-yhhd">Nhóm {d.category}</span>
              <span className="tag">{d.groupName}</span>
            </div>
            <h3 style={{ fontSize: '1.05rem' }}>{d.activeIngredient}</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginTop: 2 }}>
              Biệt dược: {d.commonBrandNames.join(', ')}
            </p>
            <div className="kv-grid" style={{ gridTemplateColumns: '1fr', gap: 5, marginTop: 8 }}>
              <div><span className="kv-label">Cơ chế</span>{d.mechanismOfAction}</div>
              <div><span className="kv-label">Chỉ định</span>{d.indications.join('; ')}</div>
              <div><span className="kv-label">Liều chuẩn tham khảo</span><span className="mono">{d.standardDosage}</span></div>
              <div><span className="kv-label">Cách dùng</span>{d.administration}</div>
              <div><span className="kv-label">Chống chỉ định</span><span style={{ color: 'var(--danger)' }}>{d.contraindications.join('; ')}</span></div>
              <div><span className="kv-label">Thận trọng</span>{d.cautions.join('; ')}</div>
              {d.combinationProtocols?.length ? (
                <div><span className="kv-label">Phối hợp tham khảo</span>{d.combinationProtocols.map((cp) => `${cp.diseaseName}: ${cp.combinedWith.join(' + ')}`).join(' | ')}</div>
              ) : null}
            </div>
          </div>
        ))}
      </div>
      {filtered.length > limit && (
        <div style={{ textAlign: 'center', marginTop: 18 }}>
          <button type="button" className="btn btn-secondary" onClick={() => setLimit((v) => v + 30)}>
            Xem thêm hoạt chất ({filtered.length - limit} còn lại)
          </button>
        </div>
      )}
    </div>
  );
}
