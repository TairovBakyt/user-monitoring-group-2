import type { StatusFilter } from '../types';

interface UsersFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: StatusFilter;
  onStatusChange: (value: StatusFilter) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export function UsersFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  onRefresh,
  isRefreshing,
}: UsersFiltersProps) {
  return (
    <div className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center">
      <input
        type="search"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Имя или логин"
        aria-label="Поиск по имени или логину"
        className="h-11 rounded-lg border border-slate-300 px-3.5 sm:w-80"
      />

      <select
        value={status}
        onChange={(event) => onStatusChange(event.target.value as StatusFilter)}
        aria-label="Фильтр по статусу"
        className="h-11 rounded-lg border border-slate-300 px-3 sm:w-56"
      >
        <option value="all">Все статусы</option>
        <option value="online">Онлайн</option>
        <option value="offline">Оффлайн</option>
      </select>

      <button
        type="button"
        onClick={onRefresh}
        disabled={isRefreshing}
        className="h-11 rounded-lg border border-[#005ce6] px-5 font-semibold text-[#005ce6] hover:bg-blue-50 disabled:opacity-60 sm:ml-auto"
      >
        {isRefreshing ? 'Обновляем...' : 'Обновить'}
      </button>
    </div>
  );
}
