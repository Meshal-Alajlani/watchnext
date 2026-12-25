import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import './styles/tokens.css';
import './styles/global.css';
import { App } from './App.jsx';
import { AppProviders } from './AppProviders.jsx';
import { createServices } from './services/createServices.js';
import { showFont } from './styles/showFont.js';

showFont();

// Created once at startup and handed to the app through context.
const services = createServices();
await services.themes.wearLast(); // before the first picture, so the original look doesn't flash up

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AppProviders services={services}>
        <App />
      </AppProviders>
    </BrowserRouter>
  </StrictMode>,
);
