// src/components/common/Footer.tsx
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bookmark, Globe, Home, type LucideIcon } from 'lucide-react';

type TabKey = 'quick' | 'map' | 'home';
type Tab = { key: TabKey; label: string; path: string; icon: LucideIcon };

const TABS: Tab[] = [
  { key: 'quick', label: 'Quick', path: '/', icon: Bookmark },
  { key: 'map', label: 'Map', path: '/map', icon: Globe },
  { key: 'home', label: 'Market', path: '/trade', icon: Home },
];

type Props = React.HTMLAttributes<HTMLElement>;

const Footer: React.FC<Props> = ({ className }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const activeKey: TabKey = pathname.startsWith('/map')
    ? 'map'
    : pathname.startsWith('/trade')
      ? 'home'
      : 'quick';

  return (
    <nav
      className={[
        'fixed bottom-0 left-1/2 -translate-x-1/2 z-50 bg-1 border-t divider-1 w-full max-w-[430px]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="Bottom Navigation"
    >
      <div className="grid grid-cols-3 items-center justify-items-center px-6 py-3">
        {TABS.map(({ key, label, path, icon: Icon }) => {
          const isActive = key === activeKey;
          return (
            <button
              key={key}
              type="button"
              onClick={() => navigate(path)}
              aria-current={isActive ? 'page' : undefined}
              className="group relative flex flex-col items-center gap-1.5"
            >
              <Icon
                aria-hidden
                size={26}
                strokeWidth={1.75}
                className={isActive ? 'text-1' : 'text-3'}
              />
              {isActive && (
                <span
                  className="absolute -bottom-1.5 block h-1 w-24 rounded-full"
                  style={{ backgroundColor: 'var(--text-1)' }}
                />
              )}
              <span className={`label-m ${isActive ? 'text-1' : 'text-3'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default Footer;
