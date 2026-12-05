export const STATUSES = ['Pending', 'In Progress', 'Completed'];
export const PRIORITIES = ['Low', 'Medium', 'High'];
export const PAGE_SIZE = 10;
export const TITLE_MAX = 100;
export const DESCRIPTION_MAX = 1000;

export const SORT_OPTIONS = [
  { value: 'createdAt', label: 'Creation date' },
  { value: 'dueDate', label: 'Due date' },
  { value: 'priority', label: 'Priority' },
  { value: 'title', label: 'Title' },
];

export const DEFAULT_FILTERS = {
  search: '',
  status: '',
  priority: '',
  sortBy: 'createdAt',
  order: 'desc',
  page: 1,
};
