import { useState, useMemo } from 'react';
import { Calculator, Clock, Sparkles } from 'lucide-react';
import { MERIDIAN_CLOCK, NGU_HANH_DATA, ElementData } from '../data/yhctSafety';

type ToolTab = 'nguhanh' | 'clock' | 'calc';

const NODE_POSITIONS: Record<ElementData['id'], { x: number; y: number }> = {
  hoa: { x: 200, y: 54 },
  tho: { x: 332, y: 152 },
  kim: { x: 282, y: 306 },
  thuy: { x: 118, y: 306 },
  moc: { x: 68, y: 152 },
};

const SINH_EDGES: [ElementData['id'], ElementData['id']][] = [
  ['moc', 'hoa'],
  ['hoa', 'tho'],
  ['tho', 'kim'],
  ['kim', 'thuy'],
  ['thuy', 'moc'],
];

const KHAC_EDGES: [ElementData['id'], ElementData['id']][] = [
  ['moc', 'tho'],
  ['tho', 'thuy'],
  ['thuy', 'hoa'],
  ['hoa', 'kim'],
  ['kim', 'moc'],
];

export function DiagramsView() {
  const [tab, setTab] = useState<ToolTab>('nguhanh');
  const [selectedEl, setSelectedEl] = useState<ElementData['id']>('moc');

  // Meridian Clock — default to current local hour slot
  const currentSlotIndex = useMemo(() => {
    const h = new Date().getHours();
    const idx = MERIDIAN_CLOCK.findIndex((m) =>
      m.startHour > m.endHour ? h >= m.startHour || h < m.endHour : h >= m.startHour && h < m.endHour
    );
    return idx >= 0 ? idx : 0;
  }, []);
  const [selectedHourIdx, setSelectedHourIdx] = useState<number>(currentSlotIndex);

  // Calculators state
  const [weightKg, setWeightKg] = useState('62');
  const [heightCm, setHeightCm] = useState('168');

  const [sex, setSex] = useState<'male' | 'female'>('male');
  const [age, setAge] = useState('55');
  const [scrVal, setScrVal] = useState('92');
  const [scrUnit, setScrUnit] = useState<'umol' | 'mgdl'>('umol');

  const [gluVal, setGluVal] = useState('7.0');
  const [hba1cVal, setHba1cVal] = useState('6.5');

  const activeElement = NGU_HANH_DATA.find((e) => e.id === selectedEl)!;
  const activeHour = MERIDIAN_CLOCK[selectedHourIdx];

  // Asian BMI (IDI & WPRO)
  const bmiResult = useMemo(() => {
    const w = parseFloat(weightKg);
    const h = parseFloat(heightCm) / 100;
    if (!w || !h || w <= 0 || h <= 0) return null;
    const bmi = w / (h * h);
    let label = 'Bình thường';
    let badge = 'tag-ok';
    if (bmi < 18.5) { label = 'Gầy (thiếu cân)'; badge = 'tag-yhhd'; }
    else if (bmi >= 23 && bmi < 25) { label = 'Thừa cân (tiền béo phì)'; badge = 'tag-amber'; }
    else if (bmi >= 25 && bmi < 30) { label = 'Béo phì độ I'; badge = 'tag-danger'; }
    else if (bmi >= 30) { label = 'Béo phì độ II'; badge = 'tag-danger'; }
    return { value: bmi.toFixed(1), label, badge, idealMin: (18.5 * h * h).toFixed(1), idealMax: (22.9 * h * h).toFixed(1) };
  }, [weightKg, heightCm]);

  // CKD-EPI 2021 Race-Free Creatinine Equation
  const egfrResult = useMemo(() => {
    const a = parseFloat(age);
    const rawCr = parseFloat(scrVal);
    if (!a || !rawCr || a < 18 || rawCr <= 0) return null;
    const scrMgDl = scrUnit === 'umol' ? rawCr / 88.4 : rawCr;
    const kappa = sex === 'female' ? 0.7 : 0.9;
    const alpha = sex === 'female' ? -0.241 : -0.302;
    const femaleFactor = sex === 'female' ? 1.012 : 1.0;
    const ratio = scrMgDl / kappa;
    const egfr = 142 * Math.pow(Math.min(ratio, 1), alpha) * Math.pow(Math.max(ratio, 1), -1.2) * Math.pow(0.9938, a) * femaleFactor;
    let stage = 'G1 — Bình thường / cao (≥ 90)';
    let badge = 'tag-ok';
    if (egfr < 15) { stage = 'G5 — Suy thận giai đoạn cuối (< 15)'; badge = 'tag-danger'; }
    else if (egfr < 30) { stage = 'G4 — Giảm nặng (15–29)'; badge = 'tag-danger'; }
    else if (egfr < 45) { stage = 'G3b — Giảm vừa đến nặng (30–44)'; badge = 'tag-amber'; }
    else if (egfr < 60) { stage = 'G3a — Giảm nhẹ đến vừa (45–59)'; badge = 'tag-amber'; }
    else if (egfr < 90) { stage = 'G2 — Giảm nhẹ (60–89)'; badge = 'tag-yhhd'; }
    return { egfr: egfr.toFixed(1), scrMgDl: scrMgDl.toFixed(2), stage, badge };
  }, [sex, age, scrVal, scrUnit]);

  const gluMgDl = useMemo(() => {
    const v = parseFloat(gluVal);
    return Number.isFinite(v) && v > 0 ? (v * 18.0182).toFixed(0) : '—';
  }, [gluVal]);

  const eAG = useMemo(() => {
    const a1c = parseFloat(hba1cVal);
    if (!Number.isFinite(a1c) || a1c <= 0) return null;
    const mg = 28.7 * a1c - 46.7;
    return { mg: mg.toFixed(0), mmol: (mg / 18.0182).toFixed(1) };
  }, [hba1cVal]);

  return (
    <div className="view-enter">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Học Cụ Tương Tác</div>
          <h1 className="page-title">Sơ đồ Trực quan &amp; Bàn tính Lâm sàng</h1>
          <p className="page-desc">
            Hiểu sâu quy luật Ngũ hành tương sinh – tương khắc, đồng hồ sinh học Tý Ngọ Lưu Chú 12 canh giờ
            và sử dụng bàn tính lâm sàng chuẩn (BMI châu Á IDI/WPRO, eGFR CKD-EPI 2021, quy đổi đơn vị xét nghiệm).
          </p>
        </div>
      </div>

      <div className="tabs-bar">
        <button type="button" className={`tab-btn ${tab === 'nguhanh' ? 'active' : ''}`} onClick={() => setTab('nguhanh')}>
          <Sparkles size={14} style={{ marginRight: 6, verticalAlign: '-2px' }} />
          Sơ đồ Ngũ Hành
        </button>
        <button type="button" className={`tab-btn ${tab === 'clock' ? 'active' : ''}`} onClick={() => setTab('clock')}>
          <Clock size={14} style={{ marginRight: 6, verticalAlign: '-2px' }} />
          Đồng hồ Tý Ngọ Lưu Chú
        </button>
        <button type="button" className={`tab-btn ${tab === 'calc' ? 'active' : ''}`} onClick={() => setTab('calc')}>
          <Calculator size={14} style={{ marginRight: 6, verticalAlign: '-2px' }} />
          Bàn tính Lâm sàng (BMI · eGFR)
        </button>
      </div>

      {/* 1. Interactive Ngũ Hành SVG */}
      {tab === 'nguhanh' && (
        <div className="diagram-layout">
          <div className="svg-stage">
            <svg viewBox="-12 -8 424 388" width="100%" style={{ maxWidth: 400 }} role="img" aria-label="Sơ đồ Ngũ hành tương sinh tương khắc">
              <defs>
                <marker id="arrowSinh" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M0,1 L9,5 L0,9 z" fill="var(--jade)" />
                </marker>
                <marker id="arrowKhac" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                  <path d="M0,1 L9,5 L0,9 z" fill="var(--yhct)" opacity="0.7" />
                </marker>
              </defs>

              <circle cx="200" cy="196" r="142" fill="none" stroke="var(--border)" strokeWidth="1" strokeDasharray="4 4" />

              {/* Tương Khắc Star Edges */}
              {KHAC_EDGES.map(([a, b]) => {
                const p1 = NODE_POSITIONS[a];
                const p2 = NODE_POSITIONS[b];
                const active = a === selectedEl || b === selectedEl;
                return (
                  <line
                    key={`k-${a}-${b}`}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke="var(--yhct)"
                    strokeWidth={active ? 2.1 : 1.1}
                    strokeDasharray="5 5"
                    opacity={active ? 0.88 : 0.25}
                  />
                );
              })}

              {/* Tương Sinh Outer Edges */}
              {SINH_EDGES.map(([a, b]) => {
                const p1 = NODE_POSITIONS[a];
                const p2 = NODE_POSITIONS[b];
                const active = a === selectedEl || b === selectedEl;
                return (
                  <line
                    key={`s-${a}-${b}`}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke="var(--jade)"
                    strokeWidth={active ? 3 : 1.8}
                    opacity={active ? 0.95 : 0.35}
                  />
                );
              })}

              {/* Nodes */}
              {NGU_HANH_DATA.map((el) => {
                const pos = NODE_POSITIONS[el.id];
                const isSel = el.id === selectedEl;
                return (
                  <g
                    key={el.id}
                    className="element-node"
                    transform={`translate(${pos.x}, ${pos.y})`}
                    onClick={() => setSelectedEl(el.id)}
                  >
                    <circle
                      r={isSel ? 45 : 39}
                      fill={isSel ? el.color : 'var(--surface)'}
                      stroke={el.color}
                      strokeWidth={isSel ? 3 : 2}
                    />
                    <text
                      textAnchor="middle"
                      y="-7"
                      fill={isSel ? '#fff' : el.color}
                      style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 16 }}
                    >
                      {el.name}
                    </text>
                    <text
                      textAnchor="middle"
                      y="9"
                      fill={isSel ? 'rgba(255,255,255,0.92)' : 'var(--ink-secondary)'}
                      style={{ fontSize: 9.8, fontWeight: 700 }}
                    >
                      {el.tang}
                    </text>
                    <text
                      textAnchor="middle"
                      y="21"
                      fill={isSel ? 'rgba(255,255,255,0.82)' : 'var(--ink-muted)'}
                      style={{ fontSize: 8.6, fontWeight: 500 }}
                    >
                      {el.phu}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div style={{ display: 'flex', gap: 18, fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
              <span><strong style={{ color: 'var(--jade-ink)' }}>───</strong> Tương sinh (vòng ngoài)</span>
              <span><strong style={{ color: 'var(--yhct-ink)' }}>- - -</strong> Tương khắc (ngôi sao)</span>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="chip-row">
              {NGU_HANH_DATA.map((el) => (
                <button
                  key={el.id}
                  type="button"
                  className="btn btn-sm"
                  style={{
                    background: el.id === selectedEl ? el.color : 'var(--bg-subtle)',
                    color: el.id === selectedEl ? '#fff' : 'var(--ink-secondary)',
                  }}
                  onClick={() => setSelectedEl(el.id)}
                >
                  Hành {el.name}
                </button>
              ))}
            </div>

            <h2 style={{ fontSize: '1.55rem', color: activeElement.color }}>
              Hành {activeElement.name} — Tạng {activeElement.tang} / Phủ {activeElement.phu}
            </h2>

            <div className="kv-grid">
              <div><span className="kv-label">Tương sinh</span>{activeElement.sinhRa}</div>
              <div><span className="kv-label">Tương khắc</span>{activeElement.khacChe}</div>
              <div><span className="kv-label">Mùa · Phương hướng</span>{activeElement.mua} · {activeElement.huong}</div>
              <div><span className="kv-label">Ngũ sắc · Ngũ vị</span>{activeElement.sac} · {activeElement.vi}</div>
              <div><span className="kv-label">Lục khí · Tình chí</span>{activeElement.khi} · {activeElement.tinhChi}</div>
              <div><span className="kv-label">Chủ thể · Khai khiếu</span>{activeElement.chuThe} · {activeElement.khaiKhieu}</div>
            </div>

            <div className="callout callout-classic" style={{ marginTop: 6, marginBottom: 0 }}>
              <div className="callout-title">Ứng dụng lâm sàng &amp; Dưỡng sinh</div>
              <p>{activeElement.clinicalTip}</p>
            </div>
          </div>
        </div>
      )}

      {/* 2. Live 12-Hour Meridian Clock */}
      {tab === 'clock' && (
        <div className="diagram-layout">
          <div className="svg-stage">
            <svg viewBox="0 0 380 380" width="100%" style={{ maxWidth: 370 }} role="img" aria-label="Đồng hồ 12 canh giờ Tý Ngọ Lưu Chú">
              <circle cx="190" cy="190" r="168" fill="none" stroke="var(--border)" strokeWidth="1.5" />
              <circle cx="190" cy="190" r="78" fill="var(--bg-subtle)" stroke="var(--border)" strokeWidth="1.2" />

              {MERIDIAN_CLOCK.map((item, idx) => {
                const startDeg = idx * 30 - 105;
                const endDeg = startDeg + 30;
                const rad1 = (startDeg * Math.PI) / 180;
                const rad2 = (endDeg * Math.PI) / 180;
                const x1 = 190 + 165 * Math.cos(rad1);
                const y1 = 190 + 165 * Math.sin(rad1);
                const x2 = 190 + 165 * Math.cos(rad2);
                const y2 = 190 + 165 * Math.sin(rad2);
                const xi1 = 190 + 82 * Math.cos(rad1);
                const yi1 = 190 + 82 * Math.sin(rad1);
                const xi2 = 190 + 82 * Math.cos(rad2);
                const yi2 = 190 + 82 * Math.sin(rad2);
                const midRad = (((startDeg + endDeg) / 2) * Math.PI) / 180;
                const lx = 190 + 126 * Math.cos(midRad);
                const ly = 190 + 126 * Math.sin(midRad);
                const isSel = idx === selectedHourIdx;
                const isNow = idx === currentSlotIndex;
                return (
                  <g
                    key={item.chi}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelectedHourIdx(idx)}
                  >
                    <path
                      d={`M ${xi1} ${yi1} L ${x1} ${y1} A 165 165 0 0 1 ${x2} ${y2} L ${xi2} ${yi2} A 82 82 0 0 0 ${xi1} ${yi1} Z`}
                      fill={isSel ? 'var(--jade)' : isNow ? 'var(--yhct-soft)' : 'var(--surface)'}
                      stroke="var(--border-strong)"
                      strokeWidth="1"
                    />
                    <text
                      x={lx}
                      y={ly - 3}
                      textAnchor="middle"
                      fill={isSel ? '#fff' : 'var(--ink)'}
                      style={{ fontSize: 12.5, fontWeight: 700, fontFamily: 'var(--font-serif)' }}
                    >
                      {item.chi}
                    </text>
                    <text
                      x={lx}
                      y={ly + 11}
                      textAnchor="middle"
                      fill={isSel ? 'rgba(255,255,255,0.88)' : 'var(--ink-muted)'}
                      style={{ fontSize: 9.2, fontFamily: 'var(--font-mono)' }}
                    >
                      {item.code}
                    </text>
                  </g>
                );
              })}

              <text x="190" y="182" textAnchor="middle" fill="var(--ink-muted)" style={{ fontSize: 10.5, fontWeight: 600 }}>
                {selectedHourIdx === currentSlotIndex ? 'ĐANG VƯỢNG' : 'CANH GIỜ'}
              </text>
              <text x="190" y="206" textAnchor="middle" fill="var(--ink)" style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 700 }}>
                Giờ {activeHour.chi}
              </text>
            </svg>
            <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
              Tự động tô sáng giờ hiện tại: <strong>Giờ {MERIDIAN_CLOCK[currentSlotIndex].chi} ({MERIDIAN_CLOCK[currentSlotIndex].range})</strong>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="chip-row">
              <span className="tag tag-jade">Hành {activeHour.element}</span>
              <span className="tag mono">{activeHour.range}</span>
              {selectedHourIdx === currentSlotIndex && <span className="tag tag-yhct">Hiện tại</span>}
            </div>
            <h2 style={{ fontSize: '1.5rem' }}>{activeHour.meridian}</h2>
            <p style={{ fontSize: '0.94rem', lineHeight: 1.65 }}><strong>Lời khuyên dưỡng sinh:</strong> {activeHour.advice}</p>
            <div className="callout callout-bridge" style={{ margin: 0 }}>
              <div className="callout-title">Liên hệ lâm sàng Đông – Tây</div>
              <p>{activeHour.clinical}</p>
            </div>
          </div>
        </div>
      )}

      {/* 3. Clinical Calculators */}
      {tab === 'calc' && (
        <div className="grid-2">
          {/* BMI Asian */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span className="tag tag-jade" style={{ alignSelf: 'flex-start' }}>IDI &amp; WPRO (Châu Á)</span>
            <h3 style={{ fontSize: '1.18rem' }}>Tính chỉ số BMI người Việt Nam</h3>
            <div className="kv-grid">
              <div>
                <label className="kv-label">Cân nặng (kg)</label>
                <input type="number" className="text-input mono" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} min="20" max="250" step="0.5" />
              </div>
              <div>
                <label className="kv-label">Chiều cao (cm)</label>
                <input type="number" className="text-input mono" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} min="100" max="230" step="1" />
              </div>
            </div>
            {bmiResult && (
              <div style={{ padding: 14, borderRadius: 'var(--radius-sm)', background: 'var(--bg-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span className="mono" style={{ fontSize: '1.65rem', fontWeight: 700 }}>{bmiResult.value} kg/m²</span>
                  <span className={`tag ${bmiResult.badge}`}>{bmiResult.label}</span>
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                  Cân nặng lý tưởng theo chiều cao này: <strong>{bmiResult.idealMin} – {bmiResult.idealMax} kg</strong>
                </p>
              </div>
            )}
          </div>

          {/* eGFR CKD-EPI 2021 */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span className="tag tag-yhhd" style={{ alignSelf: 'flex-start' }}>CKD-EPI 2021 (Race-Free)</span>
            <h3 style={{ fontSize: '1.18rem' }}>Ước tính mức lọc cầu thận (eGFR)</h3>
            <div className="kv-grid">
              <div>
                <label className="kv-label">Giới tính</label>
                <select className="select-input" style={{ width: '100%' }} value={sex} onChange={(e) => setSex(e.target.value as 'male' | 'female')}>
                  <option value="male">Nam</option>
                  <option value="female">Nữ</option>
                </select>
              </div>
              <div>
                <label className="kv-label">Tuổi (≥ 18)</label>
                <input type="number" className="text-input mono" value={age} onChange={(e) => setAge(e.target.value)} min="18" max="110" />
              </div>
              <div>
                <label className="kv-label">Creatinin huyết thanh</label>
                <input type="number" className="text-input mono" value={scrVal} onChange={(e) => setScrVal(e.target.value)} step="0.1" />
              </div>
              <div>
                <label className="kv-label">Đơn vị</label>
                <select className="select-input" style={{ width: '100%' }} value={scrUnit} onChange={(e) => setScrUnit(e.target.value as 'umol' | 'mgdl')}>
                  <option value="umol">µmol/L (VN chuẩn)</option>
                  <option value="mgdl">mg/dL</option>
                </select>
              </div>
            </div>
            {egfrResult && (
              <div style={{ padding: 14, borderRadius: 'var(--radius-sm)', background: 'var(--bg-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
                  <span className="mono" style={{ fontSize: '1.5rem', fontWeight: 700 }}>{egfrResult.egfr} mL/phút/1,73m²</span>
                  <span className={`tag ${egfrResult.badge}`}>{egfrResult.stage}</span>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                  Quy đổi SCr ≈ {egfrResult.scrMgDl} mg/dL. Nhớ chỉnh liều thuốc thận (Metformin, DOAC, kháng sinh) khi eGFR giảm!
                </p>
              </div>
            )}
          </div>

          {/* Glucose & HbA1c Converter */}
          <div className="card" style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span className="tag tag-yhhd" style={{ alignSelf: 'flex-start' }}>Quy đổi nhanh xét nghiệm</span>
            <h3 style={{ fontSize: '1.14rem' }}>Đường huyết (mmol/L ↔ mg/dL) &amp; HbA1c → eAG</h3>
            <div className="kv-grid">
              <div>
                <label className="kv-label">Glucose máu (mmol/L)</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <input type="number" className="text-input mono" style={{ maxWidth: 180 }} value={gluVal} onChange={(e) => setGluVal(e.target.value)} step="0.1" />
                  <span className="mono" style={{ fontWeight: 700, color: 'var(--yhhd-ink)' }}>= {gluMgDl} mg/dL</span>
                </div>
              </div>
              <div>
                <label className="kv-label">HbA1c (%)</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <input type="number" className="text-input mono" style={{ maxWidth: 180 }} value={hba1cVal} onChange={(e) => setHba1cVal(e.target.value)} step="0.1" />
                  <span className="mono" style={{ fontWeight: 700, color: 'var(--yhhd-ink)' }}>
                    eAG ≈ {eAG ? `${eAG.mmol} mmol/L (${eAG.mg} mg/dL)` : '—'}
                  </span>
                </div>
              </div>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
              Ghi chú học thuật: Công cụ tính toán phục vụ học tập &amp; kiểm tra chéo, không thay thế quyết định lâm sàng trực tiếp.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
