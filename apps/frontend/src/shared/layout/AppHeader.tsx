import { NavLink } from 'react-router-dom';
import type { AuthUser } from '@/modules/auth/types';

interface AppHeaderProps {
  user: AuthUser;
  onLogout: () => void;
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  isActive
    ? 'font-semibold text-[#005ce6]'
    : 'text-slate-600 hover:text-slate-900';

export function AppHeader({ user, onLogout }: AppHeaderProps) {
  return (
    <header className="flex items-center gap-6 border-b bg-white px-6 py-4">
      <strong>Мониторинг пользователей</strong>

      <nav className="flex gap-4">
        <NavLink to="/users" className={navLinkClass}>
          Пользователи
        </NavLink>
        <NavLink to="/logs" className={navLinkClass}>
          Журнал
        </NavLink>
      </nav>

      <span className="ml-auto">{user.displayName}</span>
      <button onClick={onLogout}>Выйти</button>
    </header>
  );
}
