import { useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Download,
  FilePlus2,
  Printer,
  Search,
  Trash2,
  Upload,
  X,
  BookOpen,
  AlertTriangle,
  Sparkles,
  ScrollText,
  Layers,
} from 'lucide-react';
import { DomainTrack, DifficultyLevel, StudyDocument } from '../types';

interface LibraryViewProps {
  documents: StudyDocument[];
  initialDocId?: string | null;
  bookmarks: string[];
  onToggleBookmark: (docId: string) => void;
  notes: Record<string, string>;
  onSaveNote: (docId: string, text: string) => void;
  onAddCustomDoc: (doc: StudyDocument) => void;
  onDeleteCustomDoc: (docId: string) => void;
}

const TRACK_LABELS: Record<'all' | DomainTrack | 'bookmarked', string> = {
  all: 'Tất cả',
  yhct: 'YHCT',
  yhhd: 'YHHĐ',
  integrative: 'Đông – Tây tích hợp',
  classic: 'Y thư kinh điển',
  bookmarked: 'Đã lưu',
};

export function LibraryView({
  documents,
  initialDocId,
  bookmarks,
  onToggleBookmark,
  notes,
  onSaveNote,
  onAddCustomDoc,
  onDeleteCustomDoc,
}: LibraryViewProps) {
  const [selectedId, setSelectedId] = useState<string | null>(initialDocId || null);
  const [trackFilter, setTrackFilter] = useState<'all' | DomainTrack | 'bookmarked'>('all');
  const [search, setSearch] = useState('');
  const [fontScale, setFontScale] = useState(1);
  const [showImportModal, setShowImportModal] = useState(false);

  // Add custom doc form state
  const [newTitle, setNewTitle] = useState('');
  const [newTrack, setNewTrack] = useState<DomainTrack>('yhct');
  const [newCategory, setNewCategory] = useState('Tài liệu cá nhân');
  const [newLevel, setNewLevel] = useState<DifficultyLevel>('Cơ bản');
  const [newSource, setNewSource] = useState('');
  const [newContent, setNewContent] = useState('');

  useEffect(() => {
    if (initialDocId) setSelectedId(initialDocId);
  }, [initialDocId]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [selectedId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return documents.filter((d) => {
      if (trackFilter === 'bookmarked' && !bookmarks.includes(d.id)) return false;
      if (trackFilter !== 'all' && trackFilter !== 'bookmarked' && d.track !== trackFilter) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.summary.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.tags.some((t) => t.toLowerCase().includes(q)) ||
        d.sources.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [documents, trackFilter, search, bookmarks]);

  const selectedDoc = useMemo(
    () => documents.find((d) => d.id === selectedId) || null,
    [documents, selectedId]
  );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      if (file.name.endsWith('.json')) {
        try {
          const parsed = JSON.parse(text);
          if (parsed && parsed.title && Array.isArray(parsed.sections)) {
            onAddCustomDoc({
              ...parsed,
              id: `custom-${Date.now()}`,
              isCustom: true,
              createdAt: new Date().toISOString(),
            });
            setShowImportModal(false);
            return;
          }
        } catch {
          // Fall through to plain text import
        }
      }
      setNewTitle(file.name.replace(/\.(md|txt|json)$/i, ''));
      setNewContent(text);
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleCreateCustomDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const blocks = newContent
      .split(/\n(?=#+\s)/g)
      .map((b) => b.trim())
      .filter(Boolean);

    const sections =
      blocks.length > 0
        ? blocks.map((block, idx) => {
            const lines = block.split('\n');
            let heading = `Phần ${idx + 1}`;
            let bodyLines = lines;
            if (/^#+\s/.test(lines[0])) {
              heading = lines[0].replace(/^#+\s*/, '').trim();
              bodyLines = lines.slice(1);
            }
            const bullets: string[] = [];
            const paragraphs: string[] = [];
            bodyLines.forEach((ln) => {
              const t = ln.trim();
              if (!t) return;
              if (/^[-*•]\s+/.test(t)) {
                bullets.push(t.replace(/^[-*•]\s+/, ''));
              } else {
                paragraphs.push(t);
              }
            });
            return {
              heading,
              paragraphs: paragraphs.length ? paragraphs : undefined,
              bullets: bullets.length ? bullets : undefined,
            };
          })
        : [{ heading: 'Nội dung', paragraphs: [newContent.trim()] }];

    const words = newContent.split(/\s+/).length;
    const doc: StudyDocument = {
      id: `custom-${Date.now()}`,
      title: newTitle.trim(),
      subtitle: 'Tài liệu bổ sung của bạn (lưu trực tiếp trên trình duyệt)',
      track: newTrack,
      category: newCategory.trim() || 'Tài liệu cá nhân',
      level: newLevel,
      readMinutes: Math.max(2, Math.round(words / 220)),
      sources: newSource.trim() ? [newSource.trim()] : ['Nguồn tự sưu tầm'],
      tags: [newTrack.toUpperCase(), 'Tự thêm'],
      summary: newContent.replace(/[#*•-]/g, '').trim().slice(0, 150) + (newContent.length > 150 ? '…' : ''),
      sections,
      isCustom: true,
      createdAt: new Date().toISOString(),
    };

    onAddCustomDoc(doc);
    setSelectedId(doc.id);
    setNewTitle('');
    setNewSource('');
    setNewContent('');
    setShowImportModal(false);
  };

  const handleExportDoc = (doc: StudyDocument) => {
    const mdLines = [
      `# ${doc.title}`,
      `*${doc.subtitle}*`,
      '',
      `> Tóm tắt: ${doc.summary}`,
      `> Nguồn: ${doc.sources.join(' · ')}`,
      '',
    ];
    doc.sections.forEach((s) => {
      mdLines.push(`## ${s.heading}`);
      s.paragraphs?.forEach((p) => mdLines.push('', p));
      if (s.bullets?.length) {
        mdLines.push('');
        s.bullets.forEach((b) => mdLines.push(`- ${b}`));
      }
      if (s.table) {
        mdLines.push('', `| ${s.table.headers.join(' | ')} |`, `| ${s.table.headers.map(() => '---').join(' | ')} |`);
        s.table.rows.forEach((r) => mdLines.push(`| ${r.join(' | ')} |`));
      }
      if (s.callout) {
        mdLines.push('', `> **${s.callout.title}**: ${s.callout.body}`);
      }
      mdLines.push('');
    });

    const blob = new Blob([mdLines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (selectedDoc) {
    const isBookmarked = bookmarks.includes(selectedDoc.id);
    return (
      <div className="view-enter">
        <div className="no-print" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', marginBottom: 18 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSelectedId(null)}
          >
            <ArrowLeft size={15} /> Quay lại danh sách
          </button>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setFontScale((s) => Math.max(0.88, +(s - 0.08).toFixed(2)))}
              title="Thu nhỏ chữ"
            >
              A−
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setFontScale((s) => Math.min(1.32, +(s + 0.08).toFixed(2)))}
              title="Phóng to chữ"
            >
              A+
            </button>
            <button
              type="button"
              className={`btn btn-sm ${isBookmarked ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => onToggleBookmark(selectedDoc.id)}
            >
              {isBookmarked ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
              {isBookmarked ? 'Đã lưu' : 'Lưu bài'}
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleExportDoc(selectedDoc)}>
              <Download size={15} /> Xuất .MD
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => window.print()}>
              <Printer size={15} /> In / PDF
            </button>
            {selectedDoc.isCustom && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ color: 'var(--danger)' }}
                onClick={() => {
                  onDeleteCustomDoc(selectedDoc.id);
                  setSelectedId(null);
                }}
              >
                <Trash2 size={15} /> Xóa
              </button>
            )}
          </div>
        </div>

        <div className="reader-layout" style={{ ['--reader-scale' as string]: fontScale }}>
          <article className="reader-article">
            <header className="reader-article-header">
              <div className="chip-row">
                <span
                  className={`tag ${
                    selectedDoc.track === 'yhct'
                      ? 'tag-yhct'
                      : selectedDoc.track === 'yhhd'
                        ? 'tag-yhhd'
                        : selectedDoc.track === 'classic'
                          ? 'tag-amber'
                          : 'tag-jade'
                  }`}
                >
                  {TRACK_LABELS[selectedDoc.track]}
                </span>
                <span className="tag">{selectedDoc.category}</span>
                <span className="tag">{selectedDoc.level}</span>
                <span className="tag">{selectedDoc.readMinutes} phút đọc</span>
              </div>
              <h1 className="reader-title">{selectedDoc.title}</h1>
              <p className="reader-subtitle">{selectedDoc.subtitle}</p>
            </header>

            {selectedDoc.sections.map((sec, idx) => (
              <section key={idx} id={`sec-${idx}`} className="reader-section">
                <h2>{sec.heading}</h2>
                {sec.paragraphs?.map((p, i) => (
                  <p key={i} style={{ whiteSpace: 'pre-line' }}>
                    {p}
                  </p>
                ))}
                {sec.bullets && (
                  <ul>
                    {sec.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}
                {sec.table && (
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          {sec.table.headers.map((h, i) => (
                            <th key={i}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sec.table.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {sec.callout && (
                  <div className={`callout callout-${sec.callout.kind}`}>
                    <div className="callout-title">
                      {sec.callout.kind === 'safety' && <AlertTriangle size={14} />}
                      {sec.callout.kind === 'classic' && <ScrollText size={14} />}
                      {sec.callout.kind === 'key' && <Sparkles size={14} />}
                      {sec.callout.kind === 'bridge' && <Layers size={14} />}
                      {sec.callout.title}
                    </div>
                    <p>{sec.callout.body}</p>
                  </div>
                )}
              </section>
            ))}

            <div style={{ marginTop: 28, paddingTop: 16, borderTop: '1px solid var(--border)', fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
              <strong>Nguồn tham khảo:</strong> {selectedDoc.sources.join(' · ')}
            </div>
          </article>

          <aside className="reader-aside">
            <div className="aside-box">
              <div className="aside-title">Mục lục bài đọc</div>
              {selectedDoc.sections.map((sec, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="toc-link"
                  onClick={() => document.getElementById(`sec-${idx}`)?.scrollIntoView({ behavior: 'smooth' })}
                >
                  {sec.heading}
                </button>
              ))}
            </div>

            <div className="aside-box">
              <div className="aside-title">Ghi chú cá nhân (tự lưu)</div>
              <textarea
                className="textarea-input"
                placeholder="Ghi lại điểm hay, câu hỏi thảo luận hoặc kinh nghiệm lâm sàng..."
                value={notes[selectedDoc.id] || ''}
                onChange={(e) => onSaveNote(selectedDoc.id, e.target.value)}
              />
            </div>

            <div className="aside-box">
              <div className="aside-title">Từ khóa</div>
              <div className="chip-row">
                {selectedDoc.tags.map((t) => (
                  <span key={t} className="tag">
                    #{t}
                  </span>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="view-enter">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Kho Học Liệu Số</div>
          <h1 className="page-title">Thư viện Tài liệu YHCT &amp; YHHĐ</h1>
          <p className="page-desc">
            Gồm {documents.length} chuyên khảo biên soạn sẵn (có bảng biểu, kinh văn, đối chiếu Đông–Tây và cảnh báo an toàn).
            Bạn có thể đánh dấu, ghi chú, xuất Markdown/PDF hoặc nhập thêm tài liệu riêng của mình.
          </p>
        </div>
        <button
          id="btn-add-custom-doc"
          type="button"
          className="btn btn-primary"
          onClick={() => setShowImportModal(true)}
        >
          <FilePlus2 size={17} />
          Thêm / Nhập tài liệu
        </button>
      </div>

      <div className="tabs-bar">
        {(Object.keys(TRACK_LABELS) as ('all' | DomainTrack | 'bookmarked')[]).map((k) => (
          <button
            key={k}
            type="button"
            className={`tab-btn ${trackFilter === k ? (k === 'yhct' ? 'active-yhct' : k === 'yhhd' ? 'active-yhhd' : 'active') : ''}`}
            onClick={() => setTrackFilter(k)}
          >
            {TRACK_LABELS[k]}
            {k === 'bookmarked' && bookmarks.length > 0 ? ` (${bookmarks.length})` : ''}
          </button>
        ))}
      </div>

      <div className="filter-bar">
        <div className="input-box">
          <Search size={16} />
          <input
            type="text"
            className="text-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên bài, chủ đề, từ khóa hoặc nguồn sách..."
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40, color: 'var(--ink-muted)' }}>
          <BookOpen size={28} style={{ opacity: 0.5, marginBottom: 8 }} />
          <p>Không có tài liệu phù hợp với bộ lọc hiện tại.</p>
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map((doc) => {
            const saved = bookmarks.includes(doc.id);
            return (
              <div key={doc.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div className="chip-row">
                    <span
                      className={`tag ${
                        doc.track === 'yhct'
                          ? 'tag-yhct'
                          : doc.track === 'yhhd'
                            ? 'tag-yhhd'
                            : doc.track === 'classic'
                              ? 'tag-amber'
                              : 'tag-jade'
                      }`}
                    >
                      {TRACK_LABELS[doc.track]}
                    </span>
                    <span className="tag">{doc.level}</span>
                    {doc.isCustom && <span className="tag tag-ok">Tài liệu của bạn</span>}
                  </div>
                  <button
                    type="button"
                    className="btn-ghost"
                    title={saved ? 'Bỏ lưu' : 'Lưu bài đọc'}
                    onClick={() => onToggleBookmark(doc.id)}
                  >
                    {saved ? <BookmarkCheck size={17} color="var(--jade)" /> : <Bookmark size={17} />}
                  </button>
                </div>

                <h3 style={{ fontSize: '1.14rem', cursor: 'pointer' }} onClick={() => setSelectedId(doc.id)}>
                  {doc.title}
                </h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--ink-muted)', lineHeight: 1.58 }}>
                  {doc.summary}
                </p>

                <div style={{ marginTop: 'auto', paddingTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--bg-subtle)' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                    {doc.category} · {doc.readMinutes} phút · {doc.sections.length} phần
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setSelectedId(doc.id)}
                  >
                    Đọc bài
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Custom Document Import / Author Modal */}
      {showImportModal && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Thêm tài liệu mới" onClick={() => setShowImportModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1.12rem' }}>Thêm hoặc nhập tài liệu vào thư viện</h3>
              <button type="button" className="btn-ghost" onClick={() => setShowImportModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form className="modal-body" onSubmit={handleCreateCustomDoc} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label className="btn btn-secondary btn-sm" style={{ alignSelf: 'flex-start', cursor: 'pointer' }}>
                <Upload size={15} />
                Chọn tệp .MD / .TXT / .JSON từ máy
                <input type="file" accept=".md,.txt,.json" onChange={handleFileUpload} hidden />
              </label>

              <div>
                <label className="kv-label">Tiêu đề tài liệu *</label>
                <input
                  required
                  type="text"
                  className="text-input"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="VD: Ghi chép bài giảng Châm cứu trị đau vai gáy"
                />
              </div>

              <div className="kv-grid">
                <div>
                  <label className="kv-label">Phân loại</label>
                  <select className="select-input" style={{ width: '100%' }} value={newTrack} onChange={(e) => setNewTrack(e.target.value as DomainTrack)}>
                    <option value="yhct">YHCT</option>
                    <option value="yhhd">YHHĐ</option>
                    <option value="integrative">Đông – Tây tích hợp</option>
                    <option value="classic">Y thư kinh điển</option>
                  </select>
                </div>
                <div>
                  <label className="kv-label">Cấp độ</label>
                  <select className="select-input" style={{ width: '100%' }} value={newLevel} onChange={(e) => setNewLevel(e.target.value as DifficultyLevel)}>
                    <option value="Cơ bản">Cơ bản</option>
                    <option value="Trung cấp">Trung cấp</option>
                    <option value="Lâm sàng">Lâm sàng</option>
                  </select>
                </div>
              </div>

              <div className="kv-grid">
                <div>
                  <label className="kv-label">Chuyên mục</label>
                  <input type="text" className="text-input" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} />
                </div>
                <div>
                  <label className="kv-label">Nguồn / Tác giả</label>
                  <input type="text" className="text-input" value={newSource} onChange={(e) => setNewSource(e.target.value)} placeholder="VD: Giáo trình nội bộ / PubMed..." />
                </div>
              </div>

              <div>
                <label className="kv-label">Nội dung (hỗ trợ tiêu đề ## và gạch đầu dòng -) *</label>
                <textarea
                  required
                  className="textarea-input"
                  style={{ minHeight: 190 }}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder={'## 1. Đại cương\nNội dung bài học...\n\n## 2. Điểm cần nhớ\n- Ý thứ nhất\n- Ý thứ hai'}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 6 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowImportModal(false)}>
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary">
                  Lưu vào thư viện
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
