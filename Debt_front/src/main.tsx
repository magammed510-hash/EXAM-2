import { Provider } from 'react-redux';
import { store } from './store/session';
import './store/preferences';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import { queryClient } from './api/queries';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import App from './App';
import './i18n/i18n';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>
        <BrowserRouter>
          <NuqsAdapter>
            <App />
          </NuqsAdapter>
        </BrowserRouter>
      </Provider>
    </QueryClientProvider>
  </StrictMode>,
);
