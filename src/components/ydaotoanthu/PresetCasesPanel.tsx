import { useState } from 'react';
import { PRESET_CASES } from '../../data/ydaotoanthu/presetCases';

export function PresetCasesPanel() {
  const [selectedId, setSelectedId] = useState(PRESET_CASES[0]?.id || '');
  const c = PRESET_CASES.find((x) => x.id === selectedId) || PRESET_CASES[0];

  if (!c) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="chip-row">
        {PRESET_CASES.map((pc) => (
          <button
            key={pc.id}
            type="button"
            className={`tab-btn ${selectedId === pc.id ? 'active' : ''}`}
            style={{ fontSize: '0.82rem', padding: '7px 12px' }}
            onClick={() => setSelectedId(pc.id)}
          >
            {pc.title.split(':')[0]}: {pc.badge}
          </button>
        ))}
      </div>

      <div className="card" style={{ padding: 20 }}>
        <div className="chip-row" style={{ marginBottom: 6 }}>
          <span className="tag tag-jade">{c.badge}</span>
          <span className="tag">{c.patientInfo.gender}, {c.patientInfo.age} tuổi</span>
          {c.patientInfo.occupation && <span className="tag">{c.patientInfo.occupation}</span>}
        </div>
        <h3 style={{ fontSize: '1.22rem' }}>{c.title}</h3>
        <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginTop: 2 }}>
          Hồ sơ bệnh nhân mẫu (dùng học tập): <strong>{c.patientInfo.name}</strong>
        </p>

        <div className="stats-strip" style={{ marginTop: 14, marginBottom: 14 }}>
          <div className="stat-card"><div className="stat-label">Huyết áp</div><div className="stat-value mono">{c.vitals.bloodPressure}</div></div>
          <div className="stat-card"><div className="stat-label">Mạch</div><div className="stat-value mono">{c.vitals.heartRate} l/p</div></div>
          <div className="stat-card"><div className="stat-label">Nhiệt độ</div><div className="stat-value mono">{c.vitals.temperature}°C</div></div>
          <div className="stat-card"><div className="stat-label">SpO₂ / ĐH</div><div className="stat-value mono">{c.vitals.spO2}% · {c.vitals.bloodGlucose}</div></div>
        </div>

        <div className="bridge-split">
          <div className="bridge-pane yhhd">
            <h4>Bệnh sử &amp; Triệu chứng (OPQRST)</h4>
            <p style={{ fontSize: '0.86rem' }}><strong>Lý do vào viện:</strong> {c.symptoms.mainComplaint}</p>
            <p style={{ fontSize: '0.85rem', marginTop: 6 }}><strong>Khởi phát:</strong> {c.symptoms.onset}</p>
            <p style={{ fontSize: '0.85rem', marginTop: 6 }}><strong>Tính chất đau (VAS {c.symptoms.painScale}/10):</strong> {c.symptoms.painCharacteristics}</p>
            <p style={{ fontSize: '0.85rem', marginTop: 6 }}><strong>Tiền sử:</strong> {c.symptoms.pastMedicalHistory}</p>
          </div>
          <div className="bridge-pane yhct">
            <h4>Tứ Chẩn (Vọng · Văn · Vấn · Thiết)</h4>
            <p style={{ fontSize: '0.85rem' }}><strong>Vọng:</strong> {c.fourExaminations.vong}</p>
            <p style={{ fontSize: '0.85rem', marginTop: 5 }}><strong>Thiệt chẩn:</strong> {c.fourExaminations.tongue}</p>
            <p style={{ fontSize: '0.85rem', marginTop: 5 }}><strong>Văn:</strong> {c.fourExaminations.van}</p>
            <p style={{ fontSize: '0.85rem', marginTop: 5 }}><strong>Vấn:</strong> {c.fourExaminations.van_ask}</p>
            <p style={{ fontSize: '0.85rem', marginTop: 5 }}><strong>Thiết (Mạch &amp; Khám):</strong> {c.fourExaminations.thiet}</p>
          </div>
        </div>

        <div className="callout callout-key" style={{ marginTop: 14, marginBottom: 0 }}>
          <div className="callout-title">Gợi ý thực hành biện chứng</div>
          <p>
            Hãy thử tự biện chứng Bát cương, Tạng phủ, chẩn đoán phân biệt Tây y và dấu hiệu cờ đỏ trước — sau đó mở mục <strong>Thầy Minh Y (AI)</strong> để đối chiếu lập luận!
          </p>
        </div>
      </div>
    </div>
  );
}
