import { useState, useEffect } from 'react';
import { CheckCircle2, ExternalLink, Key, ShieldCheck, Sparkles, X } from 'lucide-react';

interface ApiKeyModalProps {
  open: boolean;
  onClose: () => void;
  onKeyChange: (key: string) => void;
}

export function ApiKeyModal({ open, onClose, onKeyChange }: ApiKeyModalProps) {
  const [apiKey, setApiKey] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (open) {
      const existing = window.localStorage.getItem('yhsh_gemini_api_key') || '';
      setApiKey(existing);
      setSaved(Boolean(existing));
    }
  }, [open]);

  if (!open) return null;

  const handleSave = () => {
    const trimmed = apiKey.trim();
    if (trimmed) {
      window.localStorage.setItem('yhsh_gemini_api_key', trimmed);
      setSaved(true);
      onKeyChange(trimmed);
      window.setTimeout(onClose, 550);
    } else {
      window.localStorage.removeItem('yhsh_gemini_api_key');
      setSaved(false);
      onKeyChange('');
    }
  };

  const handleClear = () => {
    window.localStorage.removeItem('yhsh_gemini_api_key');
    setApiKey('');
    setSaved(false);
    onKeyChange('');
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Cấu hình khóa Google Gemini API"
      onClick={onClose}
    >
      <div className="modal-panel" style={{ maxWidth: 490 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="portal-icon jade" style={{ width: 36, height: 36 }}>
              <Key size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.05rem' }}>AI Nội Tại &amp; Khóa Gemini Live (Tùy chọn)</h3>
              <p style={{ fontSize: '0.76rem', color: 'var(--ok)', fontWeight: 600 }}>
                Mặc định học offline miễn phí — gắn khóa để bật nói chuyện trực tiếp giọng nam Charon.
              </p>
            </div>
          </div>
          <button type="button" className="btn-ghost" onClick={onClose} aria-label="Đóng">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="callout callout-key" style={{ margin: 0 }}>
            <div className="callout-title">
              <Sparkles size={14} /> Cách lấy khóa miễn phí từ Google AI Studio
            </div>
            <ol style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: '0.84rem', lineHeight: 1.65 }}>
              <li>
                Mở{' '}
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: 'var(--jade-ink)', fontWeight: 700, textDecoration: 'underline' }}
                >
                  aistudio.google.com/apikey <ExternalLink size={12} style={{ verticalAlign: '-1px' }} />
                </a>
              </li>
              <li>Chọn <strong>Create API key</strong> (Tạo khóa API).</li>
              <li>Sao chép mã khóa (bắt đầu bằng <code className="mono">AIzaSy...</code>) và dán bên dưới.</li>
            </ol>
          </div>

          <div>
            <label className="kv-label" htmlFor="gemini-key-input">Khóa Google Gemini API Key</label>
            <input
              id="gemini-key-input"
              type="password"
              className="text-input mono"
              value={apiKey}
              onChange={(e) => {
                setApiKey(e.target.value);
                setSaved(false);
              }}
              placeholder="Dán mã khóa AIzaSy... vào đây"
            />
          </div>

          {saved && (
            <div className="callout callout-key" style={{ margin: 0, padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={16} color="var(--ok)" />
              <span style={{ fontSize: '0.82rem' }}>Đã lưu khóa riêng trên thiết bị này.</span>
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: '0.78rem', color: 'var(--ink-muted)', background: 'var(--bg-subtle)', padding: 10, borderRadius: 'var(--radius-sm)' }}>
            <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: 1, color: 'var(--jade)' }} />
            <span>
              Khóa API chỉ lưu cục bộ trong <code className="mono">localStorage</code> trên máy của bạn và gửi trực tiếp tới Google Gemini khi bạn đặt câu hỏi — không bao giờ chia sẻ với máy chủ trung gian hay người khác.
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, paddingTop: 4 }}>
            {apiKey ? (
              <button type="button" className="btn btn-secondary btn-sm" style={{ color: 'var(--danger)' }} onClick={handleClear}>
                Xóa khóa
              </button>
            ) : (
              <span />
            )}
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
                Đóng
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={handleSave}>
                <Key size={14} /> Lưu &amp; Kích hoạt
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
