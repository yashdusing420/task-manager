import { AppError } from '../middleware/errorHandler.js';

export const STATUSES = ['Pending', 'In Progress', 'Completed'];
export const PRIORITIES = ['Low', 'Medium', 'High'];
export const SORT_FIELDS = ['title', 'dueDate', 'priority', 'createdAt'];
const ORDERS = ['asc', 'desc'];

const TITLE_MAX = 100;
const DESCRIPTION_MAX = 1000;
const SEARCH_MAX = 100;
const PAGE_MAX = 1_000_000;
const LIMIT_MAX = 100;

const length = (text) => [...text].length;

function isRealDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function checkOption(errors, field, value, allowed) {
  if (!allowed.includes(value)) {
    errors[field] = `${field} must be one of: ${allowed.join(', ')}`;
  }
}

function parseTask(body, { isUpdate }) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError(400, 'Request body must be a JSON object');
  }

  const errors = {};
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  if (!title) errors.title = 'title is required';
  else if (length(title) > TITLE_MAX) errors.title = `title must be at most ${TITLE_MAX} characters`;

  const rawDescription = body.description;
  let description = '';
  if (rawDescription === undefined) {
    errors.description = 'description is required';
  } else if (typeof rawDescription !== 'string') {
    errors.description = 'description must be text';
  } else {
    description = rawDescription.trim();
    if (!description) errors.description = 'description is required';
    else if (length(description) > DESCRIPTION_MAX) {
      errors.description = `description must be at most ${DESCRIPTION_MAX} characters`;
    }
  }

  // PUT replaces the whole task, so status and priority have no defaults there.
  const status = body.status === undefined && !isUpdate ? 'Pending' : body.status;
  const priority = body.priority === undefined && !isUpdate ? 'Medium' : body.priority;
  checkOption(errors, 'status', status, STATUSES);
  checkOption(errors, 'priority', priority, PRIORITIES);

  if (!body.dueDate) errors.dueDate = 'dueDate is required';
  else if (!isRealDate(body.dueDate)) errors.dueDate = 'dueDate must be a valid date (YYYY-MM-DD)';

  if (Object.keys(errors).length > 0) {
    throw new AppError(400, 'Validation failed', errors);
  }
  return { title, description, status, priority, dueDate: body.dueDate };
}

function parseId(value) {
  const id = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(id) || id < 1) {
    throw new AppError(400, 'Task ID must be a positive whole number');
  }
  return id;
}

function parseListQuery(query) {
  const errors = {};

  const read = (name, fallback) => {
    const value = query[name];
    if (value === undefined || value === '') return fallback;
    if (typeof value !== 'string') {
      errors[name] = `${name} must be provided only once`;
      return fallback;
    }
    return value;
  };

  const readNumber = (name, fallback, max) => {
    const value = read(name, String(fallback));
    const number = Number(value);
    if (!/^\d+$/.test(value) || number < 1 || number > max) {
      errors[name] = `${name} must be a whole number from 1 to ${max}`;
    }
    return number;
  };

  const options = {
    search: read('search', '').trim(),
    status: read('status', ''),
    priority: read('priority', ''),
    sortBy: read('sortBy', 'createdAt'),
    order: read('order', 'desc'),
    page: readNumber('page', 1, PAGE_MAX),
    limit: readNumber('limit', 10, LIMIT_MAX),
  };

  if (length(options.search) > SEARCH_MAX) errors.search = `search must be at most ${SEARCH_MAX} characters`;
  if (options.status) checkOption(errors, 'status', options.status, STATUSES);
  if (options.priority) checkOption(errors, 'priority', options.priority, PRIORITIES);
  checkOption(errors, 'sortBy', options.sortBy, SORT_FIELDS);
  checkOption(errors, 'order', options.order, ORDERS);

  if (Object.keys(errors).length > 0) {
    throw new AppError(400, 'Invalid query parameters', errors);
  }
  return options;
}

export function validateId(req, res, next) {
  res.locals.id = parseId(req.params.id);
  next();
}

export function validateListQuery(req, res, next) {
  res.locals.query = parseListQuery(req.query);
  next();
}

export function validateNewTask(req, res, next) {
  res.locals.task = parseTask(req.body, { isUpdate: false });
  next();
}

export function validateTaskUpdate(req, res, next) {
  res.locals.task = parseTask(req.body, { isUpdate: true });
  next();
}
