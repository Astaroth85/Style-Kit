import {createRoot} from 'react-dom/client';
import App, {LINEUP_KEY, POSES_KEY, SLOTS_KEY, STORAGE_KEY} from './App.tsx';
import {ErrorBoundary} from './studio/ErrorBoundary.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary storageKeys={[STORAGE_KEY, SLOTS_KEY, POSES_KEY, LINEUP_KEY]}>
    <App />
  </ErrorBoundary>,
);
