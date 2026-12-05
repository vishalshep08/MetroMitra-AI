import React from 'react';
import { Compass, Home, MessageSquare, ScanLine, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useRouter } from '../context/RouterContext';
import type { AppRoute } from '../types/civic';

export const BottomNav: React.FC = () => {
  const { t } = useApp();
  const { path, navigate } = useRouter();

  const items: Array<{ route: AppRoute; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { route: '/', label: t.nav.home, icon: Home },
    { route: '/journey', label: t.nav.journey, icon: Compass },
    { route: '/scan', label: t.nav.scan, icon: ScanLine },
    { route: '/assistant', label: t.nav.assistant, icon: MessageSquare },
    { route: '/profile', label: t.nav.profile, icon: User },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#DCE0D7] bg-[#F7F7F2]/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-sm lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = path === item.route;
          const isScan = item.route === '/scan';
          return (
            <button
              key={item.route}
              type="button"
              onClick={() => navigate(item.route)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1.5 text-[11px] font-semibold transition-colors ${
                isScan
                  ? isActive
                    ? 'bg-[#123E35] text-[#C9F36B]'
                    : 'bg-[#123E35]/10 text-[#123E35] hover:bg-[#123E35]/15'
                  : isActive
                    ? 'bg-[#ECECE4] font-bold text-[#123E35]'
                    : 'text-[#52645E] hover:text-[#172522]'
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="max-w-full truncate leading-tight">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
