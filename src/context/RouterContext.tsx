import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { AppRoute } from '../types/civic';

const VALID_ROUTES = new Set<string>([
  '/',
  '/scan',
  '/listen',
  '/assistant',
  '/assistance',
  '/report',
  '/journey',
  '/recover',
  '/saved',
  '/profile',
  '/about',
]);

function normalizePath(pathname: string): AppRoute {
  const clean = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  return (VALID_ROUTES.has(clean) ? clean : '/') as AppRoute;
}

interface RouterContextValue {
  path: AppRoute;
  navigate: (to: AppRoute) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

export const RouterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [path, setPath] = useState<AppRoute>(() => normalizePath(window.location.pathname));

  useEffect(() => {
    const onPopState = () => {
      setPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: AppRoute) => {
    const target = normalizePath(to);
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    setPath(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return <RouterContext.Provider value={{ path, navigate }}>{children}</RouterContext.Provider>;
};

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used inside RouterProvider');
  }
  return ctx;
}
