import type { AuthEventType, AuthLogEvent } from '../types';

const EVENT_LABELS: Record<AuthEventType, string> = {
  LOGIN_SUCCESS: 'Успешный вход',
  LOGIN_FAILED: 'Неудачная попытка входа',
  LOGOUT: 'Выход пользователя',
  SESSION_EXPIRED: 'Истёк срок сессии',
  USER_CREATED: 'Создан пользователь',
};

const EVENT_BADGE_CLASSES: Record<AuthEventType, string> = {
  LOGIN_SUCCESS: 'bg-green-100 text-green-800',
  LOGIN_FAILED: 'bg-red-100 text-red-800',
  LOGOUT: 'bg-slate-200 text-slate-700',
  SESSION_EXPIRED: 'bg-amber-100 text-amber-800',
  USER_CREATED: 'bg-blue-100 text-blue-800',
};

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

// Длинный UUID сессии показываем коротко, полный — во всплывающей подсказке
function shortId(id: string) {
  return `${id.slice(0, 4)}…${id.slice(-4)}`;
}

function EventUser({ event }: { event: AuthLogEvent }) {
  if (event.user) return <>{event.user.displayName}</>;

  return (
    <>
      Неизвестный пользователь
      {event.attemptedLogin && (
        <div className="text-sm text-slate-500">({event.attemptedLogin})</div>
      )}
    </>
  );
}

interface EventLogTableProps {
  events: AuthLogEvent[];
}

export function EventLogTable({ events }: EventLogTableProps) {
  return (
    <table className="w-full text-left">
      <thead className="bg-slate-50 text-sm font-semibold text-slate-700">
        <tr>
          <th className="px-6 py-3">Дата и время</th>
          <th className="px-6 py-3">Пользователь</th>
          <th className="px-6 py-3">Событие</th>
          <th className="px-6 py-3">Сессия</th>
        </tr>
      </thead>
      <tbody>
        {events.map((event) => (
          <tr key={event.id} className="border-t border-slate-200">
            <td className="px-6 py-4">
              {dateFormatter.format(new Date(event.occurredAt))}
            </td>
            <td className="px-6 py-4">
              <EventUser event={event} />
            </td>
            <td className="px-6 py-4">
              <span
                className={`rounded-lg px-3 py-1 text-sm font-semibold ${EVENT_BADGE_CLASSES[event.eventType]}`}
              >
                {EVENT_LABELS[event.eventType]}
              </span>
            </td>
            <td className="px-6 py-4" title={event.sessionId ?? undefined}>
              {event.sessionId ? shortId(event.sessionId) : '—'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
