import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, History, Gamepad2, Music, User } from 'lucide-react';
import { useStore } from '@/hooks/useStore';
import { musicStore } from '@/lib/musicStore';

const items = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, testId: 'bottom-nav-dashboard', end: true },
  { to: '/history', label: 'History', icon: History, testId: 'bottom-nav-history' },
  { to: '/game', label: 'Game', icon: Gamepad2, testId: 'bottom-nav-game' },
  { to: '/music', label: 'Music', icon: Music, testId: 'bottom-nav-music', music: true },
  { to: '/profile', label: 'Profile', icon: User, testId: 'bottom-nav-profile' },
];

export const BottomNav = React.memo(function BottomNav() {
  const { status } = useStore(musicStore);
  const musicPlaying = status === 'playing';

  return (
    <nav className="bottom-nav glass-nav" data-testid="bottom-nav">
      <div className="mx-auto flex h-full max-w-xl items-stretch justify-around px-2">
        {items.map(({ to, label, icon: Icon, testId, end, music }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            data-testid={testId}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'nav-item-active' : ''} ${music && musicPlaying ? 'nav-music-glow' : ''}`
            }
          >
            <Icon size={21} strokeWidth={2} />
            <span className="text-[10px] font-medium leading-none">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
});
