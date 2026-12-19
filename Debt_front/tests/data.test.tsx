import { Provider } from 'react-redux';
import { Routes, Route } from 'react-router-dom';
import Profile from '../src/pages/profile/profile';
import { store } from '../src/store/session';
import { beforeAll, afterAll, afterEach, expect, it } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import { http, HttpResponse, delay } from 'msw';
import { setupServer } from 'msw/node';
import '../src/i18n/i18n';
import Users from '../src/pages/users/users';
import Archive from '../src/pages/archive/archive';
import { getUsers } from '../src/api/requests';

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  cleanup();
  server.resetHandlers();
  localStorage.clear();
});
afterAll(() => server.close());

function show(page = <Users />) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <NuqsAdapter>{page}</NuqsAdapter>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

it('shows loading followed by an empty list', async () => {
  server.use(
    http.get('*/api/users', async () => {
      await delay(30);
      return HttpResponse.json([]);
    }),
  );
  show();
  expect(screen.getByText('Loading...')).toBeTruthy();
  expect(await screen.findByText('No data yet')).toBeTruthy();
});

it('shows a retry button after a failure', async () => {
  server.use(http.get('*/api/users', () => new HttpResponse(null, { status: 500 })));
  show();
  expect(await screen.findByRole('alert')).toBeTruthy();
  server.use(http.get('*/api/users', () => HttpResponse.json([{ id: '1', username: 'Ali' }])));
  fireEvent.click(screen.getByText('Retry'));
  expect(await screen.findByText('Ali')).toBeTruthy();
});

it('loads more users from one API response', async () => {
  let calls = 0;
  server.use(
    http.get('*/api/users', () => {
      calls++;
      return HttpResponse.json(
        Array.from({ length: 12 }, (_, i) => ({ id: String(i), username: 'User' + i })),
      );
    }),
  );
  show();
  fireEvent.click(await screen.findByText('Load more'));
  expect(await screen.findByText('User11')).toBeTruthy();
  expect(calls).toBe(1);
});

it('refreshes expired tokens once for concurrent requests', async () => {
  localStorage.setItem('token', 'old');
  localStorage.setItem('refreshToken', 'old-refresh');
  let calls = 0;
  server.use(
    http.get('*/api/users', ({ request }) =>
      request.headers.get('authorization') === 'Bearer new'
        ? HttpResponse.json([])
        : new HttpResponse(null, { status: 401 }),
    ),
    http.post('*/api/auth/refresh', async () => {
      calls++;
      await delay(30);
      return HttpResponse.json({ accessToken: 'new', refreshToken: 'next' });
    }),
  );
  await Promise.all([getUsers(), getUsers()]);
  expect(calls).toBe(1);
  expect(localStorage.getItem('refreshToken')).toBe('next');
});

it('shows only paid debts and restores a row after failed deletion', async () => {
  const debt = {
    id: '1',
    contact_name: 'Ali',
    amount: 20,
    paid: 20,
    status: 'paid',
    created_at: '2026-01-01',
    direction: 'they_owe_me',
  };
  server.use(
    http.get('*/api/contacts', () => HttpResponse.json([])),
    http.get('*/api/folders', () => HttpResponse.json([])),
    http.get('*/api/debts', () =>
      HttpResponse.json([debt, { ...debt, id: '2', contact_name: 'Bob', status: 'pending' }]),
    ),
    http.delete('*/api/debts/1', async () => {
      await delay(200);
      return HttpResponse.json({ error: 'Delete failed' }, { status: 500 });
    }),
  );
  show(<Archive />);
  await screen.findByText('Ali');
  expect(screen.queryByText('Bob')).toBeNull();
  fireEvent.click(document.querySelector('button.danger'));
  await screen.findByText('No data yet');
  expect(await screen.findByText('Delete failed')).toBeTruthy();
  expect(await screen.findByText('Ali')).toBeTruthy();
});

it('persists theme and signs out through the server', async () => {
  localStorage.setItem('user', JSON.stringify({ username: 'Ali' }));
  localStorage.setItem('refreshToken', 'test-session');
  server.use(http.post('*/api/auth/logout', () => new HttpResponse(null, { status: 204 })));
  show(
    <Provider store={store}>
      <Routes>
        <Route path="/" element={<Profile />} />
        <Route path="/login" element={<p>Signed out</p>} />
      </Routes>
    </Provider>,
  );
  fireEvent.click(document.querySelector('button.toggle'));
  expect(JSON.parse(localStorage.getItem('preferences')).state.dark).toBe(true);
  fireEvent.click(screen.getByText('Logout'));
  await screen.findByText('Signed out');
  expect(store.getState().session.failed).toBe(false);
  expect(localStorage.getItem('user')).toBeNull();
});
