import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { loadCatalog } from './lib/catalog';
import './index.css';

// Les produits viennent de Sanity avant le premier affichage (délai maximum 3 s).
loadCatalog().finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
