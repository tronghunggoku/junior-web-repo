import { StrictMode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { createRoot } from 'react-dom/client';

import { App } from './app';
import { queryClient } from './shared/query/query-client';

import './styles.css';

const rootElement = document.getElementById('root');
if (rootElement === null) {
  throw new Error('Không tìm thấy phần tử #root.');
}

createRoot(rootElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </StrictMode>,
);
