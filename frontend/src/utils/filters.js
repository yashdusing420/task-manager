import { DEFAULT_FILTERS, PRIORITIES, SORT_OPTIONS, STATUSES, TITLE_MAX } from './constants.js';

// Reads filters from the page URL and replaces anything invalid with the default.
export function readFilters(search) {
  const params = new URLSearchParams(search);
  const pick = (name, allowed) => (allowed.includes(params.get(name)) ? params.get(name) : DEFAULT_FILTERS[name]);
  const page = Number(params.get('page'));

  return {
    search: (params.get('search') ?? '').slice(0, TITLE_MAX),
    status: pick('status', STATUSES),
    priority: pick('priority', PRIORITIES),
    sortBy: pick('sortBy', SORT_OPTIONS.map((option) => option.value)),
    order: pick('order', ['asc', 'desc']),
    page: Number.isInteger(page) && page > 0 && page <= 1000000 ? page : 1,
  };
}

// Keeps URLs short by leaving out default values.
export function toQueryString(filters) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== DEFAULT_FILTERS[key]) params.set(key, value);
  }
  const text = params.toString();
  return text ? `?${text}` : '';
}
