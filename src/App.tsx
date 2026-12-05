import React from 'react';
import { AppProvider } from './context/AppContext';
import { RouterProvider, useRouter } from './context/RouterContext';
import { AppShell } from './components/AppShell';
import { AboutPage } from './pages/AboutPage';
import { AssistancePage } from './pages/AssistancePage';
import { AssistantPage } from './pages/AssistantPage';
import { HomePage } from './pages/HomePage';
import { JourneyPage } from './pages/JourneyPage';
import { ListenPage } from './pages/ListenPage';
import { ProfilePage } from './pages/ProfilePage';
import { ReportPage } from './pages/ReportPage';
import { SavedPage } from './pages/SavedPage';
import { ScanPage } from './pages/ScanPage';

const RouteView: React.FC = () => {
  const { path } = useRouter();

  switch (path) {
    case '/':
      return <HomePage />;
    case '/scan':
      return <ScanPage />;
    case '/listen':
      return <ListenPage />;
    case '/assistant':
      return <AssistantPage />;
    case '/assistance':
      return <AssistancePage />;
    case '/report':
      return <ReportPage />;
    case '/journey':
      return <JourneyPage />;
    case '/recover':
      return <JourneyPage recoveryMode />;
    case '/saved':
      return <SavedPage />;
    case '/profile':
      return <ProfilePage />;
    case '/about':
      return <AboutPage />;
    default:
      return <HomePage />;
  }
};

export const App: React.FC = () => {
  return (
    <RouterProvider>
      <AppProvider>
        <AppShell>
          <RouteView />
        </AppShell>
      </AppProvider>
    </RouterProvider>
  );
};

export default App;
