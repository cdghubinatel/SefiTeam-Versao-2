import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import type { ComponentProps } from 'react';
import { RouterProvider } from 'react-router';
import { SessaoProvider } from './sessao/SessaoProvider.js';

type Props = {
  /** No app, `createBrowserRouter(rotas)`; nos testes, `createMemoryRouter(rotas)`. */
  router: ComponentProps<typeof RouterProvider>['router'];
  queryClient: QueryClient;
};

export function App({ router, queryClient }: Props) {
  return (
    <QueryClientProvider client={queryClient}>
      <SessaoProvider>
        <RouterProvider router={router} />
      </SessaoProvider>
    </QueryClientProvider>
  );
}
