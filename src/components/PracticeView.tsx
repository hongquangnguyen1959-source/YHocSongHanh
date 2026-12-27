import { useState, useMemo } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { FLASHCARDS, QUIZ_QUESTIONS } from '../data/studyBank';
import { SrsProgress } from '../types';
import { PresetCasesPanel } from './ydaotoanthu/PresetCasesPanel';

interface PracticeViewProps {
  srs: SrsProgress;
  onUpdateSrs: (cardId: string, quality: 1 | 2 | 3 | 4) => void;
  bestQuizScore: number | null;
  onSaveQuizScore: (score: number) => void;
}

type PracticeTab = 'flashcards' | 'quiz' | 'cases';

export function PracticeView({ srs, onUpdateSrs, bestQuizScore, onSaveQuizScore }: PracticeViewProps) {
  const [tab, setTab] = useState<PracticeTab>('flashcards');

  // Flashcards state
  const [deckFilter, setDeckFilter] = useState('all');
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Quiz state
  const [topicFilter, setTopicFilter] = useState('all');
  const [qIdx, setQIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const decks = useMemo(() => ['all', ...Array.from(new Set(FLASHCARDS.map((c) => c.deck)))], []);
  const deckCards = useMemo(
    () => FLASHCARDS.filter((c) => deckFilter === 'all' || c.deck === deckFilter),
    [deckFilter]
  );
  const currentCard = deckCards[cardIdx % Math.max(1, deckCards.length)];

  const topics = useMemo(() => ['all', ...Array.from(new Set(QUIZ_QUESTIONS.map((q) => q.topic)))], []);
  const activeQuestions = useMemo(
    () => QUIZ_QUESTIONS.filter((q) => topicFilter === 'all' || q.topic === topicFilter),
    [topicFilter]
  );
  const currentQ = activeQuestions[qIdx];

  const masteredCount = useMemo(
    () => FLASHCARDS.filter((c) => (srs[c.id]?.reps || 0) >= 1).length,
    [srs]
  );

  const handleRate = (q: 1 | 2 | 3 | 4) => {
    if (!currentCard) return;
    onUpdateSrs(currentCard.id, q);
    setFlipped(false);
    setCardIdx((i) => (i + 1) % deckCards.length);
  };

  const handleSelectOption = (idx: number) => {
    if (selectedOpt !== null || !currentQ) return;
    setSelectedOpt(idx);
    if (idx === currentQ.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNextQuestion = () => {
    if (qIdx + 1 >= activeQuestions.length) {
      if (topicFilter === 'all') {
        onSaveQuizScore(score);
      }
      setQuizDone(true);
    } else {
      setQIdx((i) => i + 1);
      setSelectedOpt(null);
    }
  };

  const restartQuiz = () => {
    setQIdx(0);
    setSelectedOpt(null);
    setScore(0);
    setQuizDone(false);
  };

  return (
    <div className="view-enter">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Ghi Nhớ Chủ Động &amp; Biện Luận</div>
          <h1 className="page-title">Ôn tập Flashcards &amp; Ca lâm sàng</h1>
          <p className="page-desc">
            Tiến độ lặp lại ngắt quãng: <strong>{masteredCount}/{FLASHCARDS.length}</strong> thẻ đã ôn
            {bestQuizScore !== null ? ` · Điểm cao nhất đề tổng hợp: ${bestQuizScore}/${QUIZ_QUESTIONS.length}` : ''}.
          </p>
        </div>
      </div>

      <div className="tabs-bar">
        <button
          type="button"
          className={`tab-btn ${tab === 'flashcards' ? 'active' : ''}`}
          onClick={() => setTab('flashcards')}
        >
          Thẻ ghi nhớ ({FLASHCARDS.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'quiz' ? 'active' : ''}`}
          onClick={() => setTab('quiz')}
        >
          Trắc nghiệm &amp; Ca lâm sàng ({QUIZ_QUESTIONS.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'cases' ? 'active' : ''}`}
          onClick={() => setTab('cases')}
        >
          4 Hồ sơ bệnh án mẫu (Tứ chẩn)
        </button>
      </div>

      {tab === 'flashcards' && currentCard && (
        <div className="flashcard-wrap">
          <div className="filter-bar" style={{ justifyContent: 'center' }}>
            <select
              className="select-input"
              value={deckFilter}
              onChange={(e) => {
                setDeckFilter(e.target.value);
                setCardIdx(0);
                setFlipped(false);
              }}
            >
              {decks.map((d) => (
                <option key={d} value={d}>
                  {d === 'all' ? `Tất cả bộ thẻ (${FLASHCARDS.length})` : d}
                </option>
              ))}
            </select>
            <span className="tag mono">
              Thẻ {(cardIdx % deckCards.length) + 1} / {deckCards.length}
            </span>
          </div>

          <div
            className="flashcard-surface"
            role="button"
            tabIndex={0}
            aria-label="Chạm để lật thẻ ghi nhớ"
            onClick={() => setFlipped((f) => !f)}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                setFlipped((f) => !f);
              }
            }}
          >
            <div className="chip-row" style={{ width: '100%', justifyContent: 'space-between' }}>
              <span className={`tag ${currentCard.deck.includes('YHHĐ') ? 'tag-yhhd' : currentCard.deck.includes('Tương tác') ? 'tag-danger' : 'tag-yhct'}`}>
                {currentCard.deck}
              </span>
              <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>{currentCard.source}</span>
            </div>

            {!flipped ? (
              <div>
                <p className="flashcard-question">{currentCard.front}</p>
                <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', fontStyle: 'italic' }}>
                  Gợi ý: {currentCard.hint}
                </p>
              </div>
            ) : (
              <div>
                <div className="kv-label" style={{ color: 'var(--jade-ink)', marginBottom: 6 }}>Đáp án</div>
                <p className="flashcard-answer">{currentCard.back}</p>
              </div>
            )}

            <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
              {flipped ? 'Đánh giá mức độ nhớ bên dưới để chuyển thẻ →' : 'Chạm hoặc nhấn Enter để xem đáp án'}
            </span>
          </div>

          {flipped ? (
            <div className="srs-row">
              <button type="button" className="btn btn-secondary" style={{ color: 'var(--danger)' }} onClick={() => handleRate(1)}>
                Chưa nhớ
              </button>
              <button type="button" className="btn btn-secondary" style={{ color: 'var(--amber)' }} onClick={() => handleRate(2)}>
                Hơi khó
              </button>
              <button type="button" className="btn btn-secondary" style={{ color: 'var(--yhhd-ink)' }} onClick={() => handleRate(3)}>
                Nhớ tốt
              </button>
              <button type="button" className="btn btn-primary" onClick={() => handleRate(4)}>
                Rất vững
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 16 }}>
              <button type="button" className="btn btn-primary" onClick={() => setFlipped(true)}>
                Lật xem đáp án
              </button>
            </div>
          )}

          <div style={{ marginTop: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--ink-muted)', marginBottom: 6 }}>
              <span>Tiến độ hoàn thành bộ thẻ</span>
              <span className="mono">{Math.round((masteredCount / FLASHCARDS.length) * 100)}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${(masteredCount / FLASHCARDS.length) * 100}%` }} />
            </div>
          </div>
        </div>
      )}

      {tab === 'quiz' && (
        <div style={{ maxWidth: 780, margin: '0 auto' }}>
          <div className="filter-bar">
            <select
              className="select-input"
              value={topicFilter}
              onChange={(e) => {
                setTopicFilter(e.target.value);
                setQIdx(0);
                setSelectedOpt(null);
                setScore(0);
                setQuizDone(false);
              }}
            >
              {topics.map((t) => (
                <option key={t} value={t}>
                  {t === 'all' ? `Đề tổng hợp (${QUIZ_QUESTIONS.length} câu)` : t}
                </option>
              ))}
            </select>
            {!quizDone && (
              <span className="tag mono">
                Câu {qIdx + 1} / {activeQuestions.length} · Điểm: {score}
              </span>
            )}
          </div>

          {quizDone ? (
            <div className="card" style={{ textAlign: 'center', padding: 36 }}>
              <h2 style={{ fontSize: '1.8rem', marginBottom: 8 }}>Hoàn thành bài luyện tập!</h2>
              <p className="mono" style={{ fontSize: '2.2rem', fontWeight: 700, color: 'var(--jade)', margin: '12px 0' }}>
                {score} / {activeQuestions.length} ({Math.round((score / activeQuestions.length) * 100)}%)
              </p>
              <p style={{ color: 'var(--ink-muted)', marginBottom: 20 }}>
                {score / activeQuestions.length >= 0.8
                  ? 'Nền tảng Đông – Tây y và tư duy an toàn lâm sàng của bạn rất vững!'
                  : 'Hãy xem lại các phần kiến thức tương tác và luyện lại thêm một lượt nhé.'}
              </p>
              <button type="button" className="btn btn-primary" onClick={restartQuiz}>
                <RotateCcw size={16} /> Làm lại
              </button>
            </div>
          ) : currentQ ? (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="chip-row">
                <span className={`tag ${currentQ.type === 'case' ? 'tag-amber' : 'tag-jade'}`}>
                  {currentQ.type === 'case' ? 'Tình huống lâm sàng' : 'Trắc nghiệm'}
                </span>
                <span className="tag">{currentQ.topic}</span>
                <span className="tag">{currentQ.source}</span>
              </div>

              <h3 style={{ fontSize: '1.14rem', lineHeight: 1.5 }}>{currentQ.stem}</h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                {currentQ.options.map((opt, idx) => {
                  const letter = String.fromCharCode(65 + idx);
                  let cls = 'quiz-option';
                  if (selectedOpt !== null) {
                    if (idx === currentQ.correctIndex) cls += ' correct';
                    else if (idx === selectedOpt) cls += ' wrong';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={cls}
                      disabled={selectedOpt !== null}
                      onClick={() => handleSelectOption(idx)}
                    >
                      <span className="option-letter">{letter}</span>
                      <span style={{ flex: 1 }}>{opt}</span>
                      {selectedOpt !== null && idx === currentQ.correctIndex && <CheckCircle2 size={18} color="var(--ok)" />}
                      {selectedOpt === idx && idx !== currentQ.correctIndex && <XCircle size={18} color="var(--danger)" />}
                    </button>
                  );
                })}
              </div>

              {selectedOpt !== null && (
                <>
                  <div className={`callout ${selectedOpt === currentQ.correctIndex ? 'callout-key' : 'callout-safety'}`} style={{ margin: '4px 0 0' }}>
                    <div className="callout-title">
                      {selectedOpt === currentQ.correctIndex ? 'Chính xác!' : 'Cần lưu ý!'} — Giải thích học thuật
                    </div>
                    <p>{currentQ.explanation}</p>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button type="button" className="btn btn-primary" onClick={handleNextQuestion}>
                      {qIdx + 1 >= activeQuestions.length ? 'Xem kết quả' : 'Câu tiếp theo →'}
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : null}
        </div>
      )}
      {tab === 'cases' && <PresetCasesPanel />}
    </div>
  );
}
