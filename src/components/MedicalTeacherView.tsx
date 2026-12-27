import { useState, useRef, useEffect } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Key,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  AudioLines,
} from 'lucide-react';
import { ChatMessage, MedicalFocusArea, NavSection, StudyDocument } from '../types';
import { askMedicalTeacher, FOCUS_AREAS, SUGGESTED_QUESTIONS } from '../utils/medicalTeacherPrompt';
import { speakMedicalTeacher, stopTeacherSpeech } from '../utils/medicalSpeech';
import { SpeechRecognitionLike, startMedicalVoiceInput } from '../utils/medicalVoiceInput';
import { ApiKeyModal } from './ApiKeyModal';
import { LiveTeacherModal } from './LiveTeacherModal';

interface MedicalTeacherViewProps {
  documents: StudyDocument[];
  messages: ChatMessage[];
  onMessagesChange: (next: ChatMessage[]) => void;
  apiKey: string;
  onApiKeyChange: (key: string) => void;
  onNavigate: (section: NavSection, payload?: { docId?: string; subTab?: string; query?: string }) => void;
}

function renderInline(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  const regex = /\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    if (m[1] !== undefined) parts.push(<strong key={k++}>{m[1]}</strong>);
    else if (m[2] !== undefined) parts.push(<em key={k++}>{m[2]}</em>);
    else if (m[3] !== undefined) parts.push(<code key={k++} className="mono" style={{ fontSize: '0.86em', background: 'var(--bg-subtle)', padding: '1px 5px', borderRadius: 4 }}>{m[3]}</code>);
    last = regex.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts.length ? parts : text;
}

function renderMessageMarkdown(content: string): React.ReactNode {
  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keyBase: number) => {
    if (listItems.length > 0) {
      blocks.push(
        <ul key={`ul-${keyBase}`} style={{ margin: '6px 0 10px', paddingLeft: 20, lineHeight: 1.65 }}>
          {listItems.map((it, idx) => (
            <li key={idx} style={{ marginBottom: 4 }}>{renderInline(it)}</li>
          ))}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(idx);
      return;
    }
    if (/^[-*•]\s+/.test(line)) {
      listItems.push(line.replace(/^[-*•]\s+/, ''));
      return;
    }
    flushList(idx);
    if (line.startsWith('>')) {
      blocks.push(
        <blockquote key={`bq-${idx}`} className="teacher-quote">
          {renderInline(line.replace(/^>\s*/, ''))}
        </blockquote>
      );
      return;
    }
    if (/^#{1,3}\s+/.test(line)) {
      blocks.push(
        <h4 key={`h-${idx}`} style={{ fontFamily: 'var(--font-serif)', fontSize: '1.03rem', margin: '10px 0 4px', color: 'var(--ink)' }}>
          {renderInline(line.replace(/^#{1,3}\s+/, ''))}
        </h4>
      );
      return;
    }
    blocks.push(
      <p key={`p-${idx}`} style={{ margin: '0 0 8px', lineHeight: 1.68 }}>
        {renderInline(line)}
      </p>
    );
  });
  flushList(lines.length);
  return blocks;
}

export function MedicalTeacherView({
  documents,
  messages,
  onMessagesChange,
  apiKey,
  onApiKeyChange,
  onNavigate,
}: MedicalTeacherViewProps) {
  const [focus, setFocus] = useState<MedicalFocusArea>('all');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);

  const endRef = useRef<HTMLDivElement>(null);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const messagesRef = useRef<ChatMessage[]>(messages);
  const hasGemini = apiKey.trim().length >= 15;

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      stopTeacherSpeech();
      recRef.current?.abort();
    };
  }, []);

  const handleSend = async (raw?: string) => {
    const q = (raw ?? input).trim();
    if (!q || loading) return;
    setNotice(null);
    if (raw === undefined) setInput('');

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: q,
      timestamp: Date.now(),
    };

    const nextWithUser = [...messages, userMsg];
    onMessagesChange(nextWithUser);
    setLoading(true);

    try {
      const answer = await askMedicalTeacher({
        query: q,
        history: nextWithUser,
        documents,
        focus,
        apiKey,
      });

      const aiMsg: ChatMessage = {
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        content: answer.text,
        timestamp: Date.now() + 1,
        mode: answer.mode,
        modelName: answer.modelName,
        links: answer.links,
      };
      onMessagesChange([...nextWithUser, aiMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (msg: ChatMessage) => {
    navigator.clipboard?.writeText(msg.content).catch(() => {});
    setCopiedId(msg.id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const handleSpeak = (msg: ChatMessage) => {
    if (speakingId === msg.id) {
      stopTeacherSpeech();
      setSpeakingId(null);
      return;
    }
    setNotice(null);
    speakMedicalTeacher(msg.content, {
      onStart: () => setSpeakingId(msg.id),
      onEnd: () => setSpeakingId(null),
      onNotice: (m) => setNotice(m),
    });
  };

  const handleToggleMic = () => {
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }
    stopTeacherSpeech();
    setNotice(null);
    const rec = startMedicalVoiceInput({
      onStart: () => setListening(true),
      onInterim: (t) => setInput(t),
      onFinal: (finalText) => {
        setInput(finalText);
        setListening(false);
      },
      onError: (m) => {
        setNotice(m);
        setListening(false);
      },
      onEnd: () => setListening(false),
    });
    recRef.current = rec;
  };

  const handleAppendVoiceMessage = (msg: ChatMessage) => {
    const next = [...messagesRef.current, msg];
    messagesRef.current = next;
    onMessagesChange(next);
  };

  return (
    <div className="view-enter teacher-shell">
      {/* Header Banner */}
      <header className="teacher-header card">
        <div className="teacher-identity">
          <img
            src="/thay-minh-y.jpg"
            alt="Chân dung Thầy Minh Y"
            className="teacher-avatar-sm"
          />
          <div style={{ minWidth: 0 }}>
            <div className="chip-row" style={{ marginBottom: 4 }}>
              <span className="tag tag-jade">AI Giảng Sư Đông – Tây Y</span>
              <span className={`tag ${hasGemini ? 'tag-ok' : 'tag-yhhd'}`}>
                {hasGemini ? 'Gemini Live · Charon sẵn sàng' : 'AI Nội Tại (Offline)'}
              </span>
            </div>
            <h1 className="teacher-name">Thầy Minh Y</h1>
            <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
              Đối thoại trực tiếp bằng giọng nam AI Charon hoặc nhắn tin học YHCT, YHHĐ, Nam dược &amp; tương tác thuốc — bám sát {documents.length} chuyên khảo.
            </p>
          </div>
        </div>

        <div className="teacher-header-actions">
          <button
            id="btn-voice-sanctuary"
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setVoiceModalOpen(true)}
          >
            <AudioLines size={15} />
            Nói chuyện trực tiếp
          </button>
          <button
            id="btn-api-key"
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setKeyModalOpen(true)}
          >
            <Key size={15} />
            {hasGemini ? 'Khóa Gemini ✓' : 'Gắn API Key'}
          </button>
          {messages.length > 0 && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              title="Bắt đầu cuộc trò chuyện mới"
              onClick={() => {
                stopTeacherSpeech();
                setSpeakingId(null);
                onMessagesChange([]);
              }}
            >
              <RotateCcw size={15} />
              Làm mới
            </button>
          )}
        </div>
      </header>

      {/* Focus Area Tabs */}
      <div className="teacher-focus-strip" role="tablist" aria-label="Chuyên đề giảng dạy">
        {FOCUS_AREAS.map((fa) => (
          <button
            key={fa.id}
            type="button"
            role="tab"
            aria-selected={focus === fa.id}
            className={`tab-btn ${focus === fa.id ? 'active' : ''}`}
            onClick={() => setFocus(fa.id)}
          >
            {fa.label}
          </button>
        ))}
      </div>

      {/* Chat Stream */}
      <div className="teacher-chat-box card">
        <div className="teacher-messages">
          {messages.length === 0 ? (
            <div className="teacher-welcome">
              <div className="teacher-avatar-stage idle-only">
                <span className="halo-ring ring-1" />
                <img
                  src="/thay-minh-y.jpg"
                  alt="Thầy Minh Y"
                  className="teacher-portrait-md"
                />
              </div>
              <h2 style={{ fontSize: '1.35rem', marginTop: 10 }}>
                Chào em đến với lớp học của Thầy Minh Y
              </h2>
              <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', maxWidth: '58ch', lineHeight: 1.65 }}>
                Dựa trên tinh thần giảng giải tận tâm của <em>Khai Tâm</em> kết hợp kho học liệu YHCT &amp; YHHĐ chuẩn mực,
                em có thể <strong>hỏi bài trực tiếp bằng văn bản hoặc giọng nói</strong> — mặc định Thầy tự giải đáp offline từ thư viện app,
                và mở rộng sâu không giới hạn khi em gắn khóa Gemini API tùy chọn.
              </p>
              <div className="teacher-prompts-grid">
                {SUGGESTED_QUESTIONS[focus].map((q) => (
                  <button
                    key={q}
                    type="button"
                    className="teacher-prompt-card"
                    onClick={() => handleSend(q)}
                  >
                    <Sparkles size={14} color="var(--jade)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{q}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className={`chat-row ${msg.role === 'user' ? 'is-user' : 'is-ai'}`}>
                {msg.role === 'assistant' && (
                  <img
                    src="/thay-minh-y.jpg"
                    alt="Thầy Minh Y"
                    className="chat-avatar"
                  />
                )}
                <div className={`chat-bubble ${msg.role === 'user' ? 'user-bubble' : 'ai-bubble'}`}>
                  {msg.role === 'assistant' ? (
                    <>
                      <div className="chat-meta">
                        <strong>Thầy Minh Y</strong>
                        <span className="tag" style={{ fontSize: '0.67rem' }}>
                          {msg.mode === 'gemini' ? `Gemini · ${msg.modelName || 'flash'}` : 'AI Nội Tại'}
                        </span>
                      </div>
                      <div className="chat-body">{renderMessageMarkdown(msg.content)}</div>

                      {msg.links && msg.links.length > 0 && (
                        <div className="chip-row" style={{ marginTop: 10, paddingTop: 8, borderTop: '1px solid var(--border)' }}>
                          {msg.links.map((lnk, i) => (
                            <button
                              key={i}
                              type="button"
                              className="btn btn-secondary btn-sm"
                              style={{ fontSize: '0.75rem', padding: '4px 10px' }}
                              onClick={() =>
                                onNavigate(lnk.section, {
                                  docId: lnk.docId,
                                  subTab: lnk.subTab,
                                  query: lnk.query,
                                })
                              }
                            >
                              {lnk.label} <ArrowRight size={12} />
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="chat-actions">
                        <button
                          type="button"
                          className="btn-ghost btn-sm"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.76rem' }}
                          onClick={() => handleSpeak(msg)}
                        >
                          {speakingId === msg.id ? <VolumeX size={14} /> : <Volume2 size={14} />}
                          {speakingId === msg.id ? 'Dừng đọc' : 'Nghe Thầy giảng'}
                        </button>
                        <button
                          type="button"
                          className="btn-ghost btn-sm"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.76rem' }}
                          onClick={() => handleCopy(msg)}
                        >
                          {copiedId === msg.id ? <Check size={14} color="var(--ok)" /> : <Copy size={14} />}
                          {copiedId === msg.id ? 'Đã chép' : 'Sao chép'}
                        </button>
                      </div>
                    </>
                  ) : (
                    <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.55 }}>{msg.content}</div>
                  )}
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="chat-row is-ai">
              <img src="/thay-minh-y.jpg" alt="Thầy Minh Y" className="chat-avatar" />
              <div className="chat-bubble ai-bubble" style={{ color: 'var(--ink-muted)', fontSize: '0.88rem' }}>
                Thầy đang tra cứu kho học liệu &amp; soạn bài giảng cho em...
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {notice && (
          <div style={{ margin: '0 16px 8px', fontSize: '0.8rem', color: 'var(--amber)', background: 'var(--amber-soft)', padding: '7px 12px', borderRadius: 'var(--radius-sm)' }}>
            {notice}
          </div>
        )}

        {/* Composer */}
        <form
          className="teacher-composer"
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
        >
          <button
            type="button"
            className={`btn btn-sm ${listening ? 'btn-yhct' : 'btn-secondary'}`}
            title="Hỏi bằng giọng nói tiếng Việt"
            aria-label="Hỏi bằng giọng nói"
            onClick={handleToggleMic}
          >
            {listening ? <MicOff size={17} /> : <Mic size={17} />}
          </button>
          <input
            id="teacher-chat-input"
            type="text"
            className="text-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              listening
                ? 'Đang nghe câu hỏi tiếng Việt...'
                : 'Hỏi Thầy về YHCT, YHHĐ, vị thuốc, huyệt đạo, tương tác thuốc, ca lâm sàng...'
            }
          />
          <button
            id="btn-teacher-send"
            type="submit"
            className="btn btn-primary"
            disabled={loading || !input.trim()}
          >
            <Send size={16} />
            <span className="hide-mobile">Gửi</span>
          </button>
        </form>
      </div>

      <p style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', textAlign: 'center', marginTop: 10 }}>
        Thầy Minh Y chỉ hỗ trợ học tập và tra cứu học thuật — không thay thế chẩn đoán hay kê đơn của bác sĩ trực tiếp.
      </p>

      <ApiKeyModal
        open={keyModalOpen}
        onClose={() => setKeyModalOpen(false)}
        onKeyChange={onApiKeyChange}
      />
      <LiveTeacherModal
        open={voiceModalOpen}
        onClose={() => setVoiceModalOpen(false)}
        focus={focus}
        apiKey={apiKey}
        documents={documents}
        onAppendMessage={handleAppendVoiceMessage}
        onOpenApiKey={() => setKeyModalOpen(true)}
      />
    </div>
  );
}
