import '@fontsource-variable/anek-bangla';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/figtree';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App';
import './i18n';
import './styles/base.css';

async function enableMocking() {
  // Phase 1 uses MSW mock API in both dev and deployed static preview
  const useMock = import.meta.env.VITE_USE_MOCK_API !== 'false';
  if (!useMock) return;

  const { worker } = await import('./mocks/browser');
  await worker.start({
    onUnhandledRequest: 'bypass',
    serviceWorker: {
      url: '/mockServiceWorker.js',
    },
  });
}

void enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});

