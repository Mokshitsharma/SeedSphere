import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// A product photo that does not load is replaced by a plain leaf tile instead of a broken-image icon.
const LEAF = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 50"><path fill="#ecfdf5" d="M0 0h40v50H0z"/><path fill="#34d399" d="M12 31c0-10 6-15 17-15 0 11-5 17-13 17l-3 4-1-1z"/></svg>',
)}`;
document.addEventListener('error', ({ target }) => {
  if (target instanceof HTMLImageElement && target.src !== LEAF) target.src = LEAF;
}, true);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
