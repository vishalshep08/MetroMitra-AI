import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useRouter } from '../context/RouterContext';
import { formatOfflineNotice } from '../utils/share';
import { BottomNav } from './BottomNav';
import { GeminiAttribution } from './BrandMark';
import { Header } from './Header';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { preferences, t } = useApp();
  const { navigate } = useRouter();
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F7F2] text-[#172522]">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-6 sm:px-6 sm:pt-8 lg:pb-12">
        {!isOnline && (
          <div
            role="status"
            className="mb-5 flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-950"
          >
            <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-800" />
            <span>{formatOfflineNotice(preferences.language)}</span>
          </div>
        )}
        {children}
      </main>
      <footer className="hidden border-t border-[#DCE0D7] bg-[#F7F7F2] py-6 lg:block">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 text-xs text-[#52645E]">
          <div className="flex items-center gap-3">
            <span className="font-bold text-[#172522]">{t.brand.name}</span>
            <span>·</span>
            <span>{t.brand.tagline}</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('/about')}
              className="font-semibold text-[#123E35] hover:underline"
            >
              {t.nav.about}
            </button>
            <GeminiAttribution label={t.brand.poweredByGemini} />
          </div>
        </div>
      </footer>
      <BottomNav />
    </div>
  );
};
