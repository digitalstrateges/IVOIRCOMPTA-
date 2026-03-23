import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { AppProvider } from './src/context/AppContext';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

// Service Worker Registration disabled for development stability
/*
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' })
      .then(() => {
        console.log('IVOIRCOMPTA PWA: Service Worker enregistré avec succès.');
      })
      .catch(err => {
        if (err.message.includes('origin')) {
          console.log('IVOIRCOMPTA: Mode PWA limité par l\'environnement de test (Origin Mismatch).');
        } else {
          console.warn('IVOIRCOMPTA: Échec SW:', err);
        }
      });
  });
}
*/

const root = createRoot(rootElement);
root.render(
  <React.StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </React.StrictMode>
);