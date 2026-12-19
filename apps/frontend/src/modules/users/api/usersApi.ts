import { request } from '@/shared/api/http';
import type { UsersQuery, UsersResponse } from '../types';
import { getUsersMock } from './usersApi.mock';

const USE_MOCK = true;

export function getUsers(
  query: UsersQuery,
  signal: AbortSignal,
): Promise<UsersResponse> {
  if (USE_MOCK) {
    return getUsersMock(query, signal);
  }

  const params = new URLSearchParams({
    page: String(query.page),
    limit: String(query.limit),
  });

  if (query.search?.trim()) {
    params.set('search', query.search.trim());
  }

  if (query.status) {
    params.set('status', query.status);
  }

  return request<UsersResponse>(`/users?${params.toString()}`, { signal });
}
