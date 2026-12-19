interface PaginationProps {
  page: number;
  limit: number;
  total: number;
  onPageChange: (page: number) => void;
}

// Общая пагинация «1–20 из 42» для любых списков (пользователи, журнал)
export function Pagination({
  page,
  limit,
  total,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div className="flex items-center justify-between border-t border-slate-200 px-6 py-4 text-sm text-slate-600">
      <span>
        {from}–{to} из {total}
      </span>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Предыдущая страница"
          className="h-9 w-9 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
        >
          ‹
        </button>
        <span className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-[#005ce6] px-3 font-semibold text-white">
          {page}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Следующая страница"
          className="h-9 w-9 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
        >
          ›
        </button>
      </div>
    </div>
  );
}
