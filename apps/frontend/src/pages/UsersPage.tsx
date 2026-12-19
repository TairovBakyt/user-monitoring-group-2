import { useEffect, useState } from 'react';
import { useCurrentUser } from '@/modules/sessions/hooks/useCurrentUser';
import { getUsers } from '@/modules/users/api/usersApi';
import { UsersFilters } from '@/modules/users/components/UsersFilters';
import { UsersTable } from '@/modules/users/components/UsersTable';
import type { StatusFilter, UsersResponse } from '@/modules/users/types';
import { useDebounce } from '@/shared/lib/useDebounce';
import { Pagination } from '@/shared/ui/Pagination';

const PAGE_SIZE = 20;
const REFRESH_INTERVAL_MS = 15_000;
export function UsersPage() {
  const currentUser = useCurrentUser();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [refreshKey, setRefreshKey] = useState(0);
  const [data, setData] = useState<UsersResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isFetching, setIsFetching] = useState(true);

  const debouncedSearch = useDebounce(search.trim());

  useEffect(() => {
    const controller = new AbortController();

    function loadUsers() {
      getUsers(
        {
          page,
          limit: PAGE_SIZE,
          search: debouncedSearch || undefined,
          status: status === 'all' ? undefined : status,
        },
        controller.signal,
      )
        .then((response) => {
          setData(response);
          setError(null);
        })
        .catch((caught: unknown) => {
          if (controller.signal.aborted) return;
          setError(
            caught instanceof Error ? caught.message : 'Не удалось загрузить',
          );
        })
        .finally(() => {
          if (!controller.signal.aborted) setIsFetching(false);
        });
    }

    loadUsers();
    const intervalId = setInterval(loadUsers, REFRESH_INTERVAL_MS);

    return () => {
      controller.abort();
      clearInterval(intervalId);
    };
  }, [page, debouncedSearch, status, refreshKey]);

  function handleSearchChange(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleStatusChange(value: StatusFilter) {
    setStatus(value);
    setPage(1);
    setIsFetching(true);
  }

  function handlePageChange(nextPage: number) {
    setPage(nextPage);
    setIsFetching(true);
  }

  function handleRefresh() {
    setRefreshKey((key) => key + 1);
    setIsFetching(true);
  }

  return (
    <section className="mx-auto max-w-6xl">
      <h1 className="text-4xl font-bold text-[#0b1528]">Пользователи</h1>
      <p className="mt-1 text-slate-600">
        Статусы обновляются каждые 15 секунд
      </p>

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <UsersFilters
          search={search}
          onSearchChange={handleSearchChange}
          status={status}
          onStatusChange={handleStatusChange}
          onRefresh={handleRefresh}
          isRefreshing={isFetching}
        />

        {error && data && (
          <p
            role="status"
            className="bg-amber-50 px-6 py-3 text-sm text-amber-800"
          >
            Не удалось обновить данные, показаны последние полученные. {error}
          </p>
        )}

        {!data && isFetching && (
          <p className="px-6 py-10 text-center">Загрузка...</p>
        )}

        {!data && error && (
          <div role="alert" className="px-6 py-10 text-center">
            <p className="text-red-600">{error}</p>
            <button
              type="button"
              onClick={handleRefresh}
              className="mt-3 rounded-lg border border-slate-300 px-4 py-2"
            >
              Повторить
            </button>
          </div>
        )}

        {data && data.items.length === 0 && (
          <p className="px-6 py-10 text-center text-slate-600">
            Пользователи не найдены
          </p>
        )}

        {data && data.items.length > 0 && (
          <UsersTable users={data.items} currentUserId={currentUser.id} />
        )}

        {data && (
          <Pagination
            page={data.page}
            limit={data.limit}
            total={data.total}
            onPageChange={handlePageChange}
          />
        )}
      </div>

      <p className="mt-4 text-sm text-slate-500">
        Онлайн — связь с сервером в последние 90 секунд
      </p>
    </section>
  );
}
