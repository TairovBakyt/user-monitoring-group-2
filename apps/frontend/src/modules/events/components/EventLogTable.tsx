import type { UserEvent, UserEventType } from '../types';

const EVENT_LABELS: Record<UserEventType, string> = {
  login_success: 'Успешный вход',
  login_failed: 'Неудачная попытка входа',
  logout: 'Выход пользователя',
  session_expired: 'Истёк срок сессии',
};

const pad = (n: number) => String(n).padStart(2, '0');

function formatDate(iso: string) {
  const d = new Date(iso);
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function shortId(id: string) {
  return `${id.slice(0, 4)}…${id.slice(-4)}`;
}

interface Props {
  events: UserEvent[];
}

export function EventLogTable({ events }: Props) {
  return (
    <table className="events-table">
      <thead>
        <tr>
          <th>Дата и время</th>
          <th>Пользователь</th>
          <th>Событие</th>
          <th>Сессия</th>
        </tr>
      </thead>
      <tbody>
        {events.map((event) => (
          <tr key={event.id}>
            <td>{formatDate(event.occurredAt)}</td>
            <td>
              {event.userId ? (
                event.userName
              ) : (
                <>
                  Неизвестный пользователь
                  <div className="events-muted">({event.userName})</div>
                </>
              )}
            </td>
            <td>
              <span className={`events-badge events-badge--${event.eventType}`}>
                {EVENT_LABELS[event.eventType]}
              </span>
            </td>
            <td title={event.sessionId ?? undefined}>
              {event.sessionId ? shortId(event.sessionId) : '—'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}