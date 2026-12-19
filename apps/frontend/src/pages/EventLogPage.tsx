import { useEffect, useState } from 'react';
import { getAuthLogs } from '@/modules/events/api/eventsApi';
import { EventLogTable } from '@/modules/events/components/EventLogTable';
import type { AuthLogsResponse } from '@/modules/events/types';
import { Pagination } from '@/shared/ui/Pagination';

const PAGE_SIZE = 20;
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

export function EventLogPage() {
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [data, setData] = useState<AuthLogsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isFetching, setIsFetching] = useState(true);

  useEffect(() => {
    let active = true;

    getAuthLogs({ page, limit: PAGE_SIZE })
      .then((response) => {
        if (!active) return;
        setData(response);
        setError(null);
      })
      .catch((caught: unknown) => {
        if (!active) return;
        setError(
          caught instanceof Error ? caught.message : 'Не удалось загрузить',
        );
      })
      .finally(() => {
        if (active) setIsFetching(false);
      });

    return () => {
      active = false;
    };
  }, [page, refreshKey]);

  function handleRefresh() {
    setIsFetching(true);
    setRefreshKey((key) => key + 1);
  }

  function handlePageChange(nextPage: number) {
    setIsFetching(true);
    setPage(nextPage);
  }

  return (
    <section className="mx-auto max-w-6xl">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-4xl font-bold text-[#0b1528]">Журнал событий</h1>
          <p className="mt-1 text-slate-600">
            История входов и завершения сессий
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isFetching}
          className="h-11 rounded-lg bg-[#005ce6] px-5 font-semibold text-white disabled:opacity-60"
        >
          {isFetching ? 'Обновляем...' : 'Обновить'}
        </button>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {!data && isFetching && (
          <p className="px-6 py-10 text-center">Загрузка...</p>
        )}

        {error && (
          <div role="alert" className="px-6 py-6 text-center">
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
            Событий пока нет
          </p>
        )}

        {data && data.items.length > 0 && <EventLogTable events={data.items} />}

        {data && (
          <Pagination
            page={data.page}
            limit={data.limit}
            total={data.total}
            onPageChange={handlePageChange}
          />
        )}
      </div>

      <p className="mt-4 text-sm text-slate-500">Часовой пояс: {timeZone}</p>
    </section>
  );
}
