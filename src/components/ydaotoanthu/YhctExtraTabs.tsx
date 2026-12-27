import { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import { HERBAL_MATERIA } from '../../data/ydaotoanthu/herbalMateria';
import { TCM_SYNDROMES } from '../../data/ydaotoanthu/tcmSyndromes';

export function BenskyHerbsPanel({ initialQuery = '' }: { initialQuery?: string }) {
  const [q, setQ] = useState(initialQuery);
  const [category, setCategory] = useState('all');
  const [limit, setLimit] = useState(36);

  const categories = useMemo(
    () => ['all', ...Array.from(new Set(HERBAL_MATERIA.map((h) => h.category)))],
    []
  );

  const filtered = useMemo(() => {
    const lq = q.trim().toLowerCase();
    return HERBAL_MATERIA.filter((h) => {
      if (category !== 'all' && h.category !== category) return false;
      if (!lq) return true;
      return `${h.vietnameseName} ${h.pinyinName} ${h.botanicalName} ${h.chineseCharacters} ${h.category} ${h.actions.join(' ')} ${h.clinicalIndications.join(' ')} ${h.benskyNotes}`
        .toLowerCase()
        .includes(lq);
    });
  }, [q, category]);

  return (
    <div>
      <div className="filter-bar">
        <div className="input-box">
          <Search size={16} />
          <input
            type="text"
            className="text-input"
            value={q}
            onChange={(e) => { setQ(e.target.value); setLimit(36); }}
            placeholder="Tìm 300+ vị thuốc Bensky (tên Việt, pinyin, Latin, công năng, chỉ định)..."
          />
        </div>
        <select className="select-input" value={category} onChange={(e) => { setCategory(e.target.value); setLimit(36); }}>
          {categories.map((c) => <option key={c} value={c}>{c === 'all' ? `Tất cả nhóm (${categories.length - 1})` : c}</option>)}
        </select>
      </div>
      <p style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', marginBottom: 12 }}>
        Tìm thấy <strong>{filtered.length}</strong> vị thuốc từ <em>Chinese Herbal Medicine: Materia Medica (Dan Bensky 3rd Ed.)</em>.
      </p>
      <div className="grid-2">
        {filtered.slice(0, limit).map((h) => (
          <div key={h.id} className="card" style={{ padding: 16 }}>
            <div className="chip-row" style={{ marginBottom: 5 }}>
              <span className="tag tag-yhct">{h.category.replace(/^\d+\.\s*/, '')}</span>
              <span className="tag">{h.properties.nature}</span>
              <span className="tag mono">{h.dosageGram}</span>
            </div>
            <h3 style={{ fontSize: '1.06rem' }}>
              {h.vietnameseName}{' '}
              <span style={{ fontWeight: 400, color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
                {h.chineseCharacters} · {h.pinyinName}
              </span>
            </h3>
            <p style={{ fontSize: '0.8rem', fontStyle: 'italic', color: 'var(--ink-muted)' }}>{h.botanicalName}</p>
            <div className="kv-grid" style={{ gridTemplateColumns: '1fr', gap: 5, marginTop: 8 }}>
              <div><span className="kv-label">Vị · Quy kinh</span>{h.properties.flavors.join(', ')} · {h.properties.channels.join(', ')}</div>
              <div><span className="kv-label">Công năng</span>{h.actions.join('; ')}</div>
              <div><span className="kv-label">Chủ trị</span>{h.clinicalIndications.join('; ')}</div>
              <div><span className="kv-label">Kiêng kỵ</span><span style={{ color: 'var(--danger)' }}>{h.contraindications}</span></div>
              <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}><strong>Ghi chú Bensky:</strong> {h.benskyNotes}</div>
            </div>
          </div>
        ))}
      </div>
      {filtered.length > limit && (
        <div style={{ textAlign: 'center', marginTop: 18 }}>
          <button type="button" className="btn btn-secondary" onClick={() => setLimit((v) => v + 36)}>
            Xem thêm vị thuốc ({filtered.length - limit} còn lại)
          </button>
        </div>
      )}
    </div>
  );
}

export function TcmSyndromesPanel({ initialQuery = '' }: { initialQuery?: string }) {
  const [q, setQ] = useState(initialQuery);
  const [openId, setOpenId] = useState<string | null>(TCM_SYNDROMES[0]?.id || null);

  const filtered = useMemo(() => {
    const lq = q.trim().toLowerCase();
    return TCM_SYNDROMES.filter((s) =>
      !lq ||
      `${s.name} ${s.englishName} ${s.keyEtiology} ${s.treatmentPrinciple} ${s.primaryHerbalFormula.name} ${s.westernCorrelations.diseases.join(' ')}`
        .toLowerCase()
        .includes(lq)
    );
  }, [q]);

  return (
    <div>
      <div className="filter-bar">
        <div className="input-box">
          <Search size={16} />
          <input type="text" className="text-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm 16 hội chứng YHCT (Can khí uất kết, Tỳ vị hư hàn, Thận dương hư...)" />
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.map((s) => {
          const isOpen = openId === s.id;
          return (
            <div key={s.id} className="expand-card">
              <button type="button" className="expand-trigger" onClick={() => setOpenId(isOpen ? null : s.id)}>
                <div>
                  <div className="chip-row" style={{ marginBottom: 4 }}>
                    <span className="tag tag-yhct">{s.category === 'tang_phu' ? 'Tạng phủ' : s.category === 'bat_cuong' ? 'Bát cương' : 'Khí huyết'}</span>
                    <span className="tag">{s.sinoVietnamese}</span>
                    <span className="tag tag-yhhd">{s.pulseSigns.type}</span>
                  </div>
                  <strong style={{ fontSize: '1.08rem' }}>{s.name}</strong>
                  <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginTop: 2 }}>
                    {s.treatmentPrinciple} · Tây y: {s.westernCorrelations.diseases.slice(0, 3).join(', ')}
                  </p>
                </div>
                {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>
              {isOpen && (
                <div className="expand-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <p style={{ fontSize: '0.88rem' }}><strong>Nguyên nhân &amp; Cơ chế:</strong> {s.keyEtiology}</p>
                  <div className="bridge-split">
                    <div className="bridge-pane yhct">
                      <h4>Tứ chẩn &amp; Thiệt – Mạch</h4>
                      <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.84rem', lineHeight: 1.55 }}>
                        <li><strong>Vọng:</strong> {s.fourExaminations.vong}</li>
                        <li><strong>Thiệt chẩn:</strong> {s.tongueSigns.body}; {s.tongueSigns.color}; rêu {s.tongueSigns.coating}</li>
                        <li><strong>Văn:</strong> {s.fourExaminations.van}</li>
                        <li><strong>Vấn:</strong> {s.fourExaminations.van_ask}</li>
                        <li><strong>Thiết / Mạch:</strong> {s.pulseSigns.description}</li>
                      </ul>
                    </div>
                    <div className="bridge-pane yhhd">
                      <h4>Liên hệ Tây y &amp; Dinh dưỡng</h4>
                      <p style={{ fontSize: '0.84rem' }}><strong>Bệnh lý tương ứng:</strong> {s.westernCorrelations.diseases.join('; ')}</p>
                      <p style={{ fontSize: '0.84rem', marginTop: 4 }}><strong>Sinh lý Guyton:</strong> {s.westernCorrelations.guytonPhysiology}</p>
                      <p style={{ fontSize: '0.84rem', marginTop: 4 }}><strong>Dinh dưỡng:</strong> {s.westernCorrelations.nutritionAdvice.join('; ')}</p>
                    </div>
                  </div>
                  <div className="card" style={{ padding: 14, background: 'var(--surface-warm)' }}>
                    <span className="kv-label">Bài thuốc tiêu biểu: {s.primaryHerbalFormula.name} ({s.primaryHerbalFormula.sourceBook})</span>
                    <div className="table-wrap" style={{ marginTop: 6 }}>
                      <table>
                        <thead><tr><th>Vị thuốc</th><th>Vai trò</th><th>Liều</th><th>Tác dụng</th></tr></thead>
                        <tbody>
                          {s.primaryHerbalFormula.composition.map((c, i) => (
                            <tr key={i}>
                              <td><strong>{c.herb}</strong></td>
                              <td><span className={`tag ${c.role === 'Quân' ? 'tag-yhct' : ''}`}>{c.role}</span></td>
                              <td className="mono">{c.grams}g</td>
                              <td>{c.note}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <p style={{ fontSize: '0.84rem' }}><strong>Huyệt cổ điển:</strong> {s.acupuncturePrescription.classicalPoints.join(' · ')}</p>
                    {s.acupuncturePrescription.tungPoints.length > 0 && (
                      <p style={{ fontSize: '0.84rem', marginTop: 3 }}><strong>Đổng Thị:</strong> {s.acupuncturePrescription.tungPoints.join(' · ')}</p>
                    )}
                    <p style={{ fontSize: '0.83rem', color: 'var(--ink-secondary)', marginTop: 3 }}><strong>Kỹ thuật Nguyễn Tài Thu:</strong> {s.acupuncturePrescription.nguyenTaiThuTechnique}</p>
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
