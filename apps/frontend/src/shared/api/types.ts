// Общий формат списков с пагинацией из ТЗ: { items, page, limit, total }
export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
}
