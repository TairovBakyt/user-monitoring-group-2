import type { MonitoredUser } from '../types';

interface UsersTableProps {
  users: MonitoredUser[];
  currentUserId: string;
}

const timeFormatter = new Intl.DateTimeFormat('ru-RU', {
  hour: '2-digit',
  minute: '2-digit',
});

const dateTimeFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

function isSameDay(a: Date, b: Date) {
  return a.toDateString() === b.toDateString();
}

function formatLastSeen(value: string | null) {
  if (!value) return '—';

  const date = new Date(value);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  if (isSameDay(date, today)) return `Сегодня, ${timeFormatter.format(date)}`;
  if (isSameDay(date, yesterday)) return `Вчера, ${timeFormatter.format(date)}`;
  return dateTimeFormatter.format(date);
}

function StatusBadge({ status }: { status: MonitoredUser['status'] }) {
  const isOnline = status === 'online';

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ${
        isOnline ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-600'
      }`}
    >
      <span
        aria-hidden="true"
        className={`h-2 w-2 rounded-full ${isOnline ? 'bg-green-600' : 'bg-slate-500'}`}
      />
      {isOnline ? 'Онлайн' : 'Оффлайн'}
    </span>
  );
}

export function UsersTable({ users, currentUserId }: UsersTableProps) {
  return (
    <table className="w-full text-left">
      <thead className="bg-slate-50 text-sm font-semibold text-slate-700">
        <tr>
          <th className="px-6 py-3">Пользователь</th>
          <th className="px-6 py-3">Логин</th>
          <th className="px-6 py-3">Статус</th>
          <th className="px-6 py-3">Последняя связь</th>
        </tr>
      </thead>
      <tbody>
        {users.map((user) => (
          <tr key={user.id} className="border-t border-slate-200">
            <td className="px-6 py-4 font-semibold text-[#0b1528]">
              {user.displayName}
              {user.id === currentUserId && (
                <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-[#005ce6]">
                  Вы
                </span>
              )}
            </td>
            <td className="px-6 py-4 text-slate-700">{user.login}</td>
            <td className="px-6 py-4">
              <StatusBadge status={user.status} />
            </td>
            <td className="px-6 py-4 text-slate-700">
              {formatLastSeen(user.lastSeenAt)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
