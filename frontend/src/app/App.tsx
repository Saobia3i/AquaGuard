import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppHeader } from '../components/ui/AppHeader';
import { WatercolorBackdrop } from '../components/ui/States';
import { CitizenHomePage } from '../features/citizen/CitizenHomePage';
import { HotspotsPage } from '../features/hotspots/HotspotsPage';
import { CitizenReportDetailPage } from '../features/my-reports/CitizenReportDetailPage';
import { MyReportsPage } from '../features/my-reports/MyReportsPage';
import { AuthorityQueuePage } from '../features/queue/AuthorityQueuePage';
import { ReportFlowPage } from '../features/report/ReportFlowPage';
import { applyTheme, useAppStore } from './store';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 10_000,
      retry: 1,
    },
  },
});

export function App() {
  const theme = useAppStore((s) => s.theme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <div className="relative flex min-h-dvh flex-col">
          <WatercolorBackdrop />
          <AppHeader />
          <Routes>
            <Route path="/" element={<CitizenHomePage />} />
            <Route path="/report" element={<Navigate to="/report/photo" replace />} />
            <Route path="/report/:step" element={<ReportFlowPage />} />
            <Route path="/report/:step/:id" element={<ReportFlowPage />} />
            <Route path="/my-reports" element={<MyReportsPage />} />
            <Route path="/my-reports/:id" element={<CitizenReportDetailPage />} />
            <Route path="/authority" element={<AuthorityQueuePage />} />
            <Route path="/authority/hotspots" element={<HotspotsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;

