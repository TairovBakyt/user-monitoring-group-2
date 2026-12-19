import { request } from '@/shared/api/http';
import type { UsersQuery, UsersResponse } from '../types';

export function getUsers(query: UsersQuery, signal?: AbortSignal) {
  const params = new URLSearchParams({
    page: String(query.page),
    limit: String(query.limit),
  });

  if (query.search) params.set('search', query.search);
  if (query.status) params.set('status', query.status);

  return request<UsersResponse>(`/users?${params.toString()}`, { signal });
}
