import type { MonitoredUser, UsersQuery, UserResponse } from '../types';

function minutesAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}

function mockUser(): MonitoredUser[] {
  return [
    {
      id: 'mock-admin',
      login: 'admin',
      displayname: 'Администратор',
      status: 'online',
      lastSeenAt: minutesAgo(1),
    },
    {
      id: 'mock-trainee-1',
      login: 'trainee-1',
      displayname: 'Стажер-1',
      status: 'online',
      lastSeenAt: minutesAgo(30),
    },
    {
      id: 'mock-trainee-2',
      login: 'trainee-2',
      displayname: 'Стажер-2',
      status: 'online',
      lastSeenAt: minutesAgo(45),
    },
    {
      id: 'mock-trainee-3',
      login: 'trainee-3',
      displayname: 'Стажер-3',
      status: 'online',
      lastSeenAt: minutesAgo(60),
    },
  ];
}

export function getUsersMock(
  query: UsersQuery,
  signal?: AbortSignal,
): Promise<UserResponse> {
  if (signal?.aborted) {
    return Promise.reject(new DOMException('Запрос отменен', 'AbortError'));
  }
  const search = query.search?.trim().toLocaleLowerCase() ?? '';

  const filtered = mockUser().filter((user) => {
    const matchesSearch =
      !search ||
      user.displayname.toLocaleLowerCase().includes(search) ||
      user.login.toLocaleLowerCase().includes(search);

    const matchesStatus = !query.status || user.status === query.status;
    return matchesSearch && matchesStatus;
  });

  const start = (query.page - 1) * query.limit;

  return Promise.resolve({
    items: filtered.slice(start, start + query.limit),
    page: query.page,
    limit: query.limit,
    total: filtered.length,
    serverTime: new Date().toISOString(),
  });
}
