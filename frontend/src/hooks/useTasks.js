import { taskApi } from '../services/taskApi.js';
import { PAGE_SIZE } from '../utils/constants.js';
import { useAsync } from './useAsync.js';

export function useTasks(filters) {
  const params = { ...filters, limit: PAGE_SIZE };
  return useAsync((signal) => taskApi.list(params, signal), JSON.stringify(params));
}
