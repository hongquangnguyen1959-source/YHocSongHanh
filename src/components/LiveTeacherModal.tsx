import { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Send, Volume2, VolumeX, X } from 'lucide-react';
import { ChatMessage, MedicalFocusArea, StudyDocument } from '../types';
import { askMedicalTeacher, SUGGESTED_QUESTIONS } from '../utils/medicalTeacherPrompt';
import { speakMedicalTeacher, stopTeacherSpeech } from '../utils/medicalSpeech';
import { SpeechRecognitionLike, startMedicalVoiceInput } from '../utils/medicalVoiceInput';

interface LiveTeacherModalProps {
  open: boolean;
  onClose: () => void;
  focus: MedicalFocusArea;
  apiKey: string;
  documents: StudyDocument[];
  onAppendTurn: (userMsg: ChatMessage, aiMsg: ChatMessage) => void;
}

export function LiveTeacherModal({
  open,
  onClose,
  focus,
  apiKey,
  documents,
  onAppendTurn,
}: LiveTeacherModalProps) {
  const [status, setStatus] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');
  const [transcript, setTranscript] = useState('');
  const [aiReply, setAiReply] = useState(
    'Thầy Minh Y đang lắng nghe. Em nhấn micro để đặt câu hỏi bằng giọng nói hoặc chọn một chủ đề gợi ý bên dưới.'
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [quickInput, setQuickInput] = useState('');
  const recRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    if (!open) {
      recRef.current?.abort();
      recRef.current = null;
      stopTeacherSpeech();
      setStatus('idle');
      setNotice(null);
    }
  }, [open]);

  if (!open) return null;

  const submitVoiceQuestion = async (q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setNotice(null);
    setTranscript(clean);
    setStatus('thinking');
    stopTeacherSpeech();

    const userMsg: ChatMessage = {
      id: `user-v-${Date.now()}`,
      role: 'user',
      content: clean,
      timestamp: Date.now(),
    };

    const ans = await askMedicalTeacher({
      query: clean,
      history: [userMsg],
      documents,
      focus,
      apiKey,
      conciseForVoice: true,
    });

    const aiMsg: ChatMessage = {
      id: `ai-v-${Date.now() + 1}`,
      role: 'assistant',
      content: ans.text,
      timestamp: Date.now() + 1,
      mode: ans.mode,
      modelName: ans.modelName,
      links: ans.links,
    };

    onAppendTurn(userMsg, aiMsg);
    setAiReply(ans.text.replace(/\*\*/g, '').replace(/>\s*/g, ''));

    speakMedicalTeacher(ans.text, {
      onStart: () => setStatus('speaking'),
      onEnd: () => setStatus('idle'),
      onNotice: (m) => setNotice(m),
    });
  };

  const toggleListen = () => {
    if (status === 'listening') {
      recRef.current?.stop();
      setStatus('idle');
      return;
    }
    stopTeacherSpeech();
    setNotice(null);
    const rec = startMedicalVoiceInput({
      onStart: () => setStatus('listening'),
      onInterim: (t) => setTranscript(t),
      onFinal: (finalText) => {
        setTranscript(finalText);
        submitVoiceQuestion(finalText);
      },
      onError: (msg) => {
        setNotice(msg);
        setStatus('idle');
      },
      onEnd: () => {
        setStatus((prev) => (prev === 'listening' ? 'idle' : prev));
      },
    });
    recRef.current = rec;
  };

  const statusLabel =
    status === 'listening'
      ? 'Đang lắng nghe em nói...'
      : status === 'thinking'
        ? 'Thầy đang tra cứu & suy ngẫm...'
        : status === 'speaking'
          ? 'Thầy Minh Y đang giảng...'
          : 'Sẵn sàng đối thoại';

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Phòng Giảng Giọng Nói cùng Thầy Minh Y"
      onClick={onClose}
    >
      <div className="modal-panel sanctuary-panel" style={{ maxWidth: 580 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 style={{ fontSize: '1.12rem' }}>Phòng Giảng Trực Tiếp — Thầy Minh Y</h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--jade-ink)', fontWeight: 600 }}>
              {statusLabel} · {apiKey.trim().length >= 15 ? 'Gemini AI + Kho học liệu' : 'AI Nội Tại offline'}
            </p>
          </div>
          <button type="button" className="btn-ghost" onClick={onClose} aria-label="Đóng phòng giảng">
            <X size={19} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, textAlign: 'center', maxHeight: '78vh' }}>
          {/* Breathing Avatar + Halo Ripples */}
          <div className={`teacher-avatar-stage ${status === 'speaking' ? 'is-speaking' : status === 'listening' ? 'is-listening' : ''}`}>
            <span className="halo-ring ring-1" />
            <span className="halo-ring ring-2" />
            <img
              src="/thay-minh-y.jpg"
              alt="Thầy Minh Y — Giảng sư Đông – Tây Y"
              className="teacher-portrait-lg"
            />
          </div>

          {status === 'speaking' && (
            <div className="voice-wave" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <span key={i} className="wave-bar" style={{ animationDelay: `${i * 0.11}s` }} />
              ))}
            </div>
          )}

          {transcript && (
            <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', background: 'var(--bg-subtle)', padding: '7px 14px', borderRadius: 99 }}>
              Em hỏi: “{transcript}”
            </div>
          )}

          <div
            style={{
              width: '100%',
              background: 'var(--surface-warm)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              padding: '14px 16px',
              fontSize: '0.9rem',
              lineHeight: 1.65,
              textAlign: 'left',
              maxHeight: 190,
              overflowY: 'auto',
              whiteSpace: 'pre-line',
            }}
          >
            {aiReply}
          </div>

          {notice && (
            <div style={{ fontSize: '0.8rem', color: 'var(--amber)', background: 'var(--amber-soft)', padding: '8px 12px', borderRadius: 'var(--radius-sm)', width: '100%' }}>
              {notice}
            </div>
          )}

          {/* Voice Controls */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
            <button
              type="button"
              className={`btn ${status === 'listening' ? 'btn-yhct' : 'btn-primary'}`}
              onClick={toggleListen}
            >
              {status === 'listening' ? <MicOff size={17} /> : <Mic size={17} />}
              {status === 'listening' ? 'Dừng nghe' : 'Nói hỏi Thầy'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                if (status === 'speaking') {
                  stopTeacherSpeech();
                  setStatus('idle');
                } else {
                  speakMedicalTeacher(aiReply, {
                    onStart: () => setStatus('speaking'),
                    onEnd: () => setStatus('idle'),
                    onNotice: (m) => setNotice(m),
                  });
                }
              }}
            >
              {status === 'speaking' ? <VolumeX size={17} /> : <Volume2 size={17} />}
              {status === 'speaking' ? 'Tắt tiếng' : 'Nghe lại'}
            </button>
          </div>

          {/* Typed fallback inside voice modal */}
          <form
            style={{ display: 'flex', gap: 8, width: '100%' }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!quickInput.trim() || status === 'thinking') return;
              const q = quickInput;
              setQuickInput('');
              submitVoiceQuestion(q);
            }}
          >
            <input
              type="text"
              className="text-input"
              value={quickInput}
              onChange={(e) => setQuickInput(e.target.value)}
              placeholder="Hoặc gõ nhanh câu hỏi tại đây để Thầy cất tiếng giảng..."
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={status === 'thinking'}>
              <Send size={15} />
            </button>
          </form>

          {/* Quick Suggested Pills */}
          <div className="chip-row" style={{ justifyContent: 'center' }}>
            {SUGGESTED_QUESTIONS[focus].slice(0, 3).map((sq) => (
              <button
                key={sq}
                type="button"
                className="tag"
                style={{ cursor: 'pointer', padding: '5px 10px' }}
                onClick={() => submitVoiceQuestion(sq)}
              >
                {sq.length > 48 ? `${sq.slice(0, 48)}…` : sq}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
