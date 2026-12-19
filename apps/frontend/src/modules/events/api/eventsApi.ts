import { request } from '@/shared/api/http';
import type { AuthLogsQuery, AuthLogsResponse } from '../types';

// GET /api/auth-logs?page&limit&userId&eventType&from&to
export function getAuthLogs(query: AuthLogsQuery, signal?: AbortSignal) {
  const params = new URLSearchParams({
    page: String(query.page),
    limit: String(query.limit),
  });

  if (query.userId) params.set('userId', query.userId);
  if (query.eventType) params.set('eventType', query.eventType);
  if (query.from) params.set('from', query.from);
  if (query.to) params.set('to', query.to);

  return request<AuthLogsResponse>(`/auth-logs?${params.toString()}`, {
    signal,
  });
}
