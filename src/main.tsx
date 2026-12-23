import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);

const splash = document.getElementById('wedding-splash');
if (splash) {
  const hideSplash = () => {
    splash.classList.add('is-hidden');
    window.setTimeout(() => splash.remove(), 520);
  };
  splash.addEventListener('click', hideSplash, { once: true });
  window.setTimeout(hideSplash, 5000);
}
