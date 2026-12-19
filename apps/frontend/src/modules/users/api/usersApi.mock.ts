import type { MonitoredUser, UsersQuery, UsersResponse } from '../types';

function minutesAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}

const ONLINE_WINDOW_MINUTES = 1.5;

function presence(
  minutes: number | null,
): Pick<MonitoredUser, 'status' | 'lastSeenAt'> {
  if (minutes === null) return { status: 'offline', lastSeenAt: null };

  return {
    status: minutes <= ONLINE_WINDOW_MINUTES ? 'online' : 'offline',
    lastSeenAt: minutesAgo(minutes),
  };
}

function mockUser(): MonitoredUser[] {
  return [
    {
      id: 'mock-admin',
      login: 'admin',
      displayName: 'Администратор',
      ...presence(1),
    },
    {
      id: 'mock-trainee-1',
      login: 'trainee-1',
      displayName: 'Стажер-1',
      ...presence(30),
    },
    {
      id: 'mock-trainee-2',
      login: 'trainee-2',
      displayName: 'Стажер-2',
      ...presence(45),
    },
    {
      id: 'mock-trainee-3',
      login: 'trainee-3',
      displayName: 'Стажер-3',
      ...presence(null),
    },
  ];
}

export async function getUsersMock(
  query: UsersQuery,
  signal?: AbortSignal,
): Promise<UsersResponse> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  if (signal?.aborted) {
    return Promise.reject(new DOMException('Запрос отменен', 'AbortError'));
  }
  const search = query.search?.trim().toLocaleLowerCase() ?? '';

  const filtered = mockUser().filter((user) => {
    const matchesSearch =
      !search ||
      user.displayName.toLocaleLowerCase().includes(search) ||
      user.login.toLocaleLowerCase().includes(search);

    const matchesStatus = !query.status || user.status === query.status;
    return matchesSearch && matchesStatus;
  });

  const start = (query.page - 1) * query.limit;

  return {
    items: filtered.slice(start, start + query.limit),
    page: query.page,
    limit: query.limit,
    total: filtered.length,
    serverTime: new Date().toISOString(),
  };
}
