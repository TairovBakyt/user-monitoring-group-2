import type { UserEvent } from './types';

export const mockEvents: UserEvent[] = [
  {
    id: '1',
    occurredAt: '2026-11-16T04:42:00Z',
    userId: 'u1',
    userName: 'Стажёр 1',
    eventType: 'login_success',
    sessionId: 'a81f9c1e-5b7d-4e2a-9f10-6d3c000102bd',
  },
  {
    id: '2',
    occurredAt: '2026-11-16T04:40:00Z',
    userId: 'u2',
    userName: 'Стажёр 2',
    eventType: 'login_success',
    sessionId: 'b42a7d3f-1c8e-4b6a-8e21-5f9d000011ce',
  },
  {
    id: '3',
    occurredAt: '2026-11-16T04:35:00Z',
    userId: 'u3',
    userName: 'Стажёр 3',
    eventType: 'logout',
    sessionId: 'c17d5e9a-3b2f-4d7c-9a44-7e1b000028af',
  },
  {
    id: '4',
    occurredAt: '2026-11-16T04:30:00Z',
    userId: 'u4',
    userName: 'Стажёр 4',
    eventType: 'session_expired',
    sessionId: 'd38c2b6e-9f4a-4c1d-b755-2a8e000040be',
  },
  {
    id: '5',
    occurredAt: '2026-11-16T04:28:00Z',
    userId: null,
    userName: 'guest',
    eventType: 'login_failed',
    sessionId: null,
  },
  {
    id: '6',
    occurredAt: '2026-11-16T04:20:00Z',
    userId: 'u3',
    userName: 'Стажёр 3',
    eventType: 'login_success',
    sessionId: 'c17d5e9a-3b2f-4d7c-9a44-7e1b000028af',
  },
];
