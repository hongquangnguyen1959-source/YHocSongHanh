import {
  BookOpen,
  Compass,
  GraduationCap,
  Home,
  Layers,
  Leaf,
  Moon,
  Scan,
  Search,
  Sparkles,
  Stethoscope,
  Sun,
  X,
} from 'lucide-react';
import { NavSection } from '../types';

interface SidebarProps {
  active: NavSection;
  onSelect: (section: NavSection) => void;
  onOpenSearch: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  docCount: number;
  bookmarkCount: number;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof Home; group: 'main' | 'domains' | 'tools'; accent?: 'yhct' | 'yhhd'; badgeKey?: 'docs' | 'bookmarks' }[] = [
  { id: 'home', label: 'Trang chủ', icon: Home, group: 'main' },
  { id: 'teacher', label: 'Thầy Minh Y (AI)', icon: Sparkles, group: 'main' },
  { id: 'library', label: 'Thư viện tài liệu', icon: BookOpen, group: 'main', badgeKey: 'docs' },
  { id: 'atlas3d', label: 'Mô hình 3D & Huyệt đạo', icon: Scan, group: 'domains', accent: 'yhct' },
  { id: 'yhct', label: 'Y học cổ truyền', icon: Leaf, group: 'domains', accent: 'yhct' },
  { id: 'yhhd', label: 'Y học hiện đại', icon: Stethoscope, group: 'domains', accent: 'yhhd' },
  { id: 'integrative', label: 'Kết hợp Đông – Tây', icon: Layers, group: 'domains' },
  { id: 'diagrams', label: 'Sơ đồ & Công cụ', icon: Compass, group: 'tools' },
  { id: 'practice', label: 'Ôn tập & Ca lâm sàng', icon: GraduationCap, group: 'tools', badgeKey: 'bookmarks' },
];

export function Sidebar({
  active,
  onSelect,
  onOpenSearch,
  theme,
  onToggleTheme,
  mobileOpen,
  onCloseMobile,
  docCount,
  bookmarkCount,
}: SidebarProps) {
  const renderGroup = (group: 'main' | 'domains' | 'tools', heading: string) => (
    <div className="nav-group" key={group}>
      <div className="nav-group-label">{heading}</div>
      {NAV_ITEMS.filter((i) => i.group === group).map((item) => {
        const Icon = item.icon;
        const isActive = active === item.id;
        const activeClass = isActive
          ? item.accent === 'yhct'
            ? 'active-yhct'
            : item.accent === 'yhhd'
              ? 'active-yhhd'
              : 'active'
          : '';
        return (
          <button
            key={item.id}
            id={`nav-${item.id}`}
            type="button"
            className={`nav-item ${activeClass}`}
            onClick={() => {
              onSelect(item.id);
              onCloseMobile();
            }}
          >
            <Icon size={18} strokeWidth={1.9} />
            <span>{item.label}</span>
            {item.badgeKey === 'docs' && <span className="nav-badge">{docCount}</span>}
            {item.badgeKey === 'bookmarks' && bookmarkCount > 0 && (
              <span className="nav-badge" title="Số tài liệu đã lưu">
                {bookmarkCount}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      <div
        className={`mobile-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`} aria-label="Điều hướng chính">
        <div className="brand-row">
          <img
            src="/emblem-wreath.jpg"
            alt="Biểu trưng Y Học Song Hành"
            className="brand-emblem"
          />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="brand-title">Y Học Song Hành</div>
            <div className="brand-subtitle">YHCT &amp; YHHĐ Tích Hợp</div>
          </div>
          {mobileOpen && (
            <button
              type="button"
              className="btn-ghost"
              aria-label="Đóng menu"
              onClick={onCloseMobile}
            >
              <X size={18} />
            </button>
          )}
        </div>

        <button
          id="btn-global-search"
          type="button"
          className="sidebar-search-btn"
          onClick={() => {
            onOpenSearch();
            onCloseMobile();
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Search size={15} />
            <span>Tìm nhanh...</span>
          </span>
          <kbd>Ctrl K</kbd>
        </button>

        {renderGroup('main', 'Học liệu')}
        {renderGroup('domains', 'Chuyên ngành')}
        {renderGroup('tools', 'Thực hành')}

        <div className="sidebar-footer">
          <button
            id="btn-theme-toggle"
            type="button"
            className="theme-toggle-btn"
            onClick={onToggleTheme}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
              <span>{theme === 'light' ? 'Chế độ đọc tối' : 'Chế độ giấy sáng'}</span>
            </span>
          </button>
          <p className="sidebar-disclaimer">
            Tài liệu học tập &amp; tra cứu học thuật; không thay thế chẩn đoán hay kê đơn trực tiếp của bác sĩ.
            <br />
            <span style={{ opacity: 0.78, fontFamily: 'var(--font-mono)', fontSize: '0.68rem' }}>Phiên bản v1.4.0 · 3D &amp; Live AI</span>
          </p>
        </div>
      </aside>
    </>
  );
}
