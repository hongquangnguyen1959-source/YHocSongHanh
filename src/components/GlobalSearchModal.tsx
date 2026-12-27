import { useMemo, useState, useEffect, useRef } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';
import { NavSection, StudyDocument } from '../types';
import { YHCT_HERBS } from '../data/yhctHerbs';
import { YHCT_FORMULAS } from '../data/yhctFormulas';
import { YHCT_ACUPOINTS } from '../data/yhctAcupoints';
import { YHHD_PATHOLOGY } from '../data/yhhdPathology';
import { HERB_DRUG_INTERACTIONS, YHHD_DRUG_CLASSES } from '../data/yhhdPharmacology';
import { INTEGRATIVE_BRIDGES, CLASSIC_BIBLIOGRAPHY } from '../data/integrativeMatrix';

interface SearchResult {
  id: string;
  kind: string;
  tagClass: string;
  title: string;
  snippet: string;
  action: () => void;
}

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  documents: StudyDocument[];
  onNavigate: (section: NavSection, payload?: { docId?: string; subTab?: string; query?: string }) => void;
}

function normalize(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export function GlobalSearchModal({ open, onClose, documents, onNavigate }: GlobalSearchModalProps) {
  const [q, setQ] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQ('');
    }
  }, [open]);

  const results = useMemo<SearchResult[]>(() => {
    const raw = q.trim();
    const nq = normalize(raw);
    const items: SearchResult[] = [];

    documents.forEach((d) => {
      const hay = normalize(`${d.title} ${d.subtitle} ${d.summary} ${d.category} ${d.tags.join(' ')}`);
      if (!nq || hay.includes(nq)) {
        items.push({
          id: `doc-${d.id}`,
          kind: 'Bài giảng',
          tagClass: d.track === 'yhct' ? 'tag-yhct' : d.track === 'yhhd' ? 'tag-yhhd' : 'tag-jade',
          title: d.title,
          snippet: d.summary,
          action: () => onNavigate('library', { docId: d.id }),
        });
      }
    });

    YHCT_HERBS.forEach((h) => {
      const hay = normalize(`${h.name} ${h.latin} ${h.group} ${h.congNang} ${h.chuTri} ${h.westNote}`);
      if (nq && hay.includes(nq)) {
        items.push({
          id: `herb-${h.id}`,
          kind: 'Vị thuốc',
          tagClass: 'tag-yhct',
          title: `${h.name} (${h.latin})`,
          snippet: h.congNang,
          action: () => onNavigate('yhct', { subTab: 'herbs', query: h.name }),
        });
      }
    });

    YHCT_FORMULAS.forEach((f) => {
      const hay = normalize(`${f.name} ${f.source} ${f.group} ${f.chuTri} ${f.congNang}`);
      if (nq && hay.includes(nq)) {
        items.push({
          id: `f-${f.id}`,
          kind: 'Bài thuốc',
          tagClass: 'tag-yhct',
          title: f.name,
          snippet: `${f.congNang} — ${f.source}`,
          action: () => onNavigate('yhct', { subTab: 'formulas', query: f.name }),
        });
      }
    });

    YHCT_ACUPOINTS.forEach((a) => {
      const hay = normalize(`${a.code} ${a.name} ${a.meridian} ${a.indications} ${a.actions}`);
      if (nq && hay.includes(nq)) {
        items.push({
          id: `ac-${a.code}`,
          kind: 'Huyệt đạo',
          tagClass: 'tag-yhct',
          title: `${a.name} (${a.code})`,
          snippet: a.indications,
          action: () => onNavigate('yhct', { subTab: 'acupoints', query: a.name }),
        });
      }
    });

    YHHD_PATHOLOGY.forEach((p) => {
      const hay = normalize(`${p.name} ${p.icd10} ${p.specialty} ${p.definition} ${p.yhctCounterpart}`);
      if (nq && hay.includes(nq)) {
        items.push({
          id: `path-${p.id}`,
          kind: 'Bệnh học YHHĐ',
          tagClass: 'tag-yhhd',
          title: `${p.name} (${p.icd10})`,
          snippet: p.definition,
          action: () => onNavigate('yhhd', { subTab: 'pathology', query: p.name }),
        });
      }
    });

    YHHD_DRUG_CLASSES.forEach((d) => {
      const hay = normalize(`${d.name} ${d.representatives} ${d.indications} ${d.herbAlerts}`);
      if (nq && hay.includes(nq)) {
        items.push({
          id: `drug-${d.id}`,
          kind: 'Thuốc Tây y',
          tagClass: 'tag-yhhd',
          title: d.name,
          snippet: d.representatives,
          action: () => onNavigate('yhhd', { subTab: 'drugs', query: d.name }),
        });
      }
    });

    HERB_DRUG_INTERACTIONS.forEach((it) => {
      const hay = normalize(`${it.herb} ${it.drug} ${it.clinicalRisk} ${it.mechanism}`);
      if (nq && hay.includes(nq)) {
        items.push({
          id: `int-${it.id}`,
          kind: 'Tương tác thuốc',
          tagClass: 'tag-danger',
          title: `${it.herb} × ${it.drug}`,
          snippet: it.clinicalRisk,
          action: () => onNavigate('integrative', { subTab: 'interactions', query: it.herb.split(' ')[0] }),
        });
      }
    });

    INTEGRATIVE_BRIDGES.forEach((b) => {
      const hay = normalize(`${b.disease} ${b.yhctView.diseaseName} ${b.safeSynergy}`);
      if (nq && hay.includes(nq)) {
        items.push({
          id: `br-${b.id}`,
          kind: 'Đông – Tây',
          tagClass: 'tag-jade',
          title: b.disease,
          snippet: b.safeSynergy,
          action: () => onNavigate('integrative', { subTab: 'matrix', query: b.disease }),
        });
      }
    });

    CLASSIC_BIBLIOGRAPHY.forEach((c) => {
      const hay = normalize(`${c.title} ${c.author} ${c.highlights}`);
      if (nq && hay.includes(nq)) {
        items.push({
          id: `bib-${c.id}`,
          kind: 'Y thư',
          tagClass: 'tag-amber',
          title: c.title,
          snippet: `${c.author} — ${c.highlights}`,
          action: () => onNavigate('integrative', { subTab: 'bibliography' }),
        });
      }
    });

    return items.slice(0, 28);
  }, [q, documents, onNavigate]);

  if (!open) return null;

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm toàn bộ kho học liệu"
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header" style={{ gap: 10 }}>
          <Search size={18} color="var(--ink-muted)" />
          <input
            ref={inputRef}
            id="global-search-input"
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm bài giảng, vị thuốc, bài thuốc, huyệt đạo, bệnh học, tương tác thuốc..."
            style={{
              flex: 1,
              border: 'none',
              background: 'transparent',
              fontSize: '0.96rem',
              outline: 'none',
            }}
          />
          <button type="button" className="btn-ghost" onClick={onClose} aria-label="Đóng tìm kiếm">
            <X size={18} />
          </button>
        </div>
        <div className="modal-body" style={{ padding: 10 }}>
          {!q.trim() && (
            <div style={{ padding: '6px 10px 8px', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
              Gợi ý thử: <strong>Đan sâm</strong>, <strong>Warfarin</strong>, <strong>Hợp cốc</strong>, <strong>Lục vị</strong>, <strong>Đái tháo đường</strong>, <strong>Phản vệ</strong>, <strong>Tuệ Tĩnh</strong>
            </div>
          )}
          {results.length === 0 ? (
            <div style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--ink-muted)' }}>
              Không tìm thấy mục nào khớp với “{q}”. Hãy thử từ khóa ngắn hơn.
            </div>
          ) : (
            results.map((r) => (
              <button
                key={r.id}
                type="button"
                className="search-result-item"
                onClick={() => {
                  r.action();
                  onClose();
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
                  <span className={`tag ${r.tagClass}`}>{r.kind}</span>
                  <strong style={{ fontSize: '0.91rem', color: 'var(--ink)' }}>{r.title}</strong>
                  <ArrowRight size={14} style={{ marginLeft: 'auto', color: 'var(--ink-muted)' }} />
                </div>
                <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', lineHeight: 1.45 }}>
                  {r.snippet.length > 130 ? `${r.snippet.slice(0, 130)}…` : r.snippet}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
