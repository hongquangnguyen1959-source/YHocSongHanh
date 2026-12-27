import { useState, useEffect, useMemo, useCallback } from 'react';
import { Menu, Search } from 'lucide-react';
import { ChatMessage, NavSection, SrsProgress, StudyDocument } from './types';
import { BUILTIN_DOCUMENTS } from './data/curriculumDocs';
import { FLASHCARDS } from './data/studyBank';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Sidebar } from './components/Sidebar';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { HomeView } from './components/HomeView';
import { LibraryView } from './components/LibraryView';
import { YhctAtlasView } from './components/YhctAtlasView';
import { YhhdClinicView } from './components/YhhdClinicView';
import { IntegrativeView } from './components/IntegrativeView';
import { DiagramsView } from './components/DiagramsView';
import { PracticeView } from './components/PracticeView';
import { MedicalTeacherView } from './components/MedicalTeacherView';
import { Atlas3DView } from './components/Atlas3DView';

export default function App() {
  const [section, setSection] = useState<NavSection>('home');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('yhsh_theme', 'light');
  const [customDocs, setCustomDocs] = useLocalStorage<StudyDocument[]>('yhsh_custom_docs', []);
  const [bookmarks, setBookmarks] = useLocalStorage<string[]>('yhsh_bookmarks', []);
  const [notes, setNotes] = useLocalStorage<Record<string, string>>('yhsh_notes', {});
  const [srs, setSrs] = useLocalStorage<SrsProgress>('yhsh_srs', {});
  const [bestQuizScore, setBestQuizScore] = useLocalStorage<number | null>('yhsh_best_quiz', null);
  const [chatMessages, setChatMessages] = useLocalStorage<ChatMessage[]>('yhsh_teacher_chat', []);
  const [geminiKey, setGeminiKey] = useState<string>(() => {
    try {
      return window.localStorage.getItem('yhsh_gemini_api_key') || '';
    } catch {
      return '';
    }
  });

  // Navigation deep-link payload
  const [targetDocId, setTargetDocId] = useState<string | null>(null);
  const [targetSubTab, setTargetSubTab] = useState<string | undefined>(undefined);
  const [targetQuery, setTargetQuery] = useState<string | undefined>(undefined);

  const allDocuments = useMemo(() => [...customDocs, ...BUILTIN_DOCUMENTS], [customDocs]);

  const masteredCards = useMemo(
    () => FLASHCARDS.filter((c) => (srs[c.id]?.reps || 0) >= 1).length,
    [srs]
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavigate = useCallback(
    (next: NavSection, payload?: { docId?: string; subTab?: string; query?: string }) => {
      setSection(next);
      setTargetDocId(payload?.docId ?? null);
      setTargetSubTab(payload?.subTab);
      setTargetQuery(payload?.query);
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    },
    []
  );

  const handleToggleBookmark = useCallback(
    (docId: string) => {
      setBookmarks((prev) => (prev.includes(docId) ? prev.filter((id) => id !== docId) : [...prev, docId]));
    },
    [setBookmarks]
  );

  const handleSaveNote = useCallback(
    (docId: string, text: string) => {
      setNotes((prev) => ({ ...prev, [docId]: text }));
    },
    [setNotes]
  );

  const handleAddCustomDoc = useCallback(
    (doc: StudyDocument) => {
      setCustomDocs((prev) => [doc, ...prev]);
    },
    [setCustomDocs]
  );

  const handleDeleteCustomDoc = useCallback(
    (docId: string) => {
      setCustomDocs((prev) => prev.filter((d) => d.id !== docId));
      setBookmarks((prev) => prev.filter((id) => id !== docId));
    },
    [setCustomDocs, setBookmarks]
  );

  const handleUpdateSrs = useCallback(
    (cardId: string, quality: 1 | 2 | 3 | 4) => {
      setSrs((prev) => {
        const cur = prev[cardId] || { intervalDays: 1, ease: 2.5, dueAt: Date.now(), reps: 0 };
        let nextInterval = 1;
        let nextEase = cur.ease;
        let nextReps = cur.reps;

        if (quality === 1) {
          nextInterval = 0.25;
          nextEase = Math.max(1.3, cur.ease - 0.2);
          nextReps = 0;
        } else if (quality === 2) {
          nextInterval = Math.max(1, Math.round(cur.intervalDays * 1.2));
          nextEase = Math.max(1.3, cur.ease - 0.08);
          nextReps += 1;
        } else if (quality === 3) {
          nextInterval = cur.reps === 0 ? 1 : Math.round(cur.intervalDays * cur.ease);
          nextReps += 1;
        } else {
          nextInterval = cur.reps === 0 ? 4 : Math.round(cur.intervalDays * cur.ease * 1.3);
          nextEase = cur.ease + 0.12;
          nextReps += 1;
        }

        return {
          ...prev,
          [cardId]: {
            intervalDays: nextInterval,
            ease: +nextEase.toFixed(2),
            dueAt: Date.now() + nextInterval * 86400 * 1000,
            reps: nextReps,
          },
        };
      });
    },
    [setSrs]
  );

  const handleSaveQuizScore = useCallback(
    (score: number) => {
      setBestQuizScore((prev) => (prev === null || score > prev ? score : prev));
    },
    [setBestQuizScore]
  );

  return (
    <div className="app-shell">
      <Sidebar
        active={section}
        onSelect={(s) => handleNavigate(s)}
        onOpenSearch={() => setSearchOpen(true)}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        docCount={allDocuments.length}
        bookmarkCount={bookmarks.length}
      />

      <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <header className="mobile-header no-print">
          <button
            type="button"
            className="btn-ghost"
            aria-label="Mở menu điều hướng"
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={21} />
          </button>
          <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: '1.05rem' }}>
            Y Học Song Hành
          </span>
          <button
            type="button"
            className="btn-ghost"
            aria-label="Tìm kiếm"
            onClick={() => setSearchOpen(true)}
          >
            <Search size={20} />
          </button>
        </header>

        <main className="main-area">
          {section === 'home' && (
            <HomeView
              documents={allDocuments}
              onNavigate={handleNavigate}
              masteredCards={masteredCards}
              bestQuizScore={bestQuizScore}
            />
          )}

          {section === 'teacher' && (
            <MedicalTeacherView
              documents={allDocuments}
              messages={chatMessages}
              onMessagesChange={setChatMessages}
              apiKey={geminiKey}
              onApiKeyChange={setGeminiKey}
              onNavigate={handleNavigate}
            />
          )}

          {section === 'library' && (
            <LibraryView
              documents={allDocuments}
              initialDocId={targetDocId}
              bookmarks={bookmarks}
              onToggleBookmark={handleToggleBookmark}
              notes={notes}
              onSaveNote={handleSaveNote}
              onAddCustomDoc={handleAddCustomDoc}
              onDeleteCustomDoc={handleDeleteCustomDoc}
            />
          )}

          {section === 'atlas3d' && (
            <Atlas3DView initialTab={targetSubTab} initialQuery={targetQuery} />
          )}

          {section === 'yhct' && (
            <YhctAtlasView initialTab={targetSubTab} initialQuery={targetQuery} />
          )}

          {section === 'yhhd' && (
            <YhhdClinicView initialTab={targetSubTab} initialQuery={targetQuery} />
          )}

          {section === 'integrative' && (
            <IntegrativeView initialTab={targetSubTab} initialQuery={targetQuery} />
          )}

          {section === 'diagrams' && <DiagramsView />}

          {section === 'practice' && (
            <PracticeView
              srs={srs}
              onUpdateSrs={handleUpdateSrs}
              bestQuizScore={bestQuizScore}
              onSaveQuizScore={handleSaveQuizScore}
            />
          )}

          <footer className="site-footer no-print">
            <span>
              <strong>Y Học Song Hành</strong> — Kho học liệu &amp; công cụ giảng dạy YHCT · YHHĐ tích hợp.
            </span>
            <span>
              Lưu ý: Chỉ phục vụ học tập &amp; nghiên cứu học thuật. Khi có triệu chứng cấp cứu, gọi <strong>115</strong> ngay.
            </span>
          </footer>
        </main>
      </div>

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        documents={allDocuments}
        onNavigate={handleNavigate}
      />
    </div>
  );
}
