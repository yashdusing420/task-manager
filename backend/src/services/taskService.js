import { AppError } from '../middleware/errorHandler.js';

// Column names cannot be SQL parameters, so sorting only uses this fixed list.
const SORT_EXPRESSIONS = {
  title: 'unicode_lower(title)',
  dueDate: 'due_date',
  priority: "CASE priority WHEN 'Low' THEN 1 WHEN 'Medium' THEN 2 ELSE 3 END",
  createdAt: 'created_at',
};

function toTask(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? '',
    status: row.status,
    priority: row.priority,
    dueDate: row.due_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function buildFilters({ search, status, priority }) {
  const conditions = [];
  const params = [];

  if (search) {
    // instr() treats % and _ as normal characters, unlike LIKE.
    conditions.push('instr(unicode_lower(title), unicode_lower(?)) > 0');
    params.push(search);
  }
  if (status) {
    conditions.push('status = ?');
    params.push(status);
  }
  if (priority) {
    conditions.push('priority = ?');
    params.push(priority);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  return { where, params };
}

export function createTaskService(db) {
  function getSummary() {
    const row = db.prepare(`
      SELECT COUNT(*) AS total,
             COALESCE(SUM(status = 'Pending'), 0)     AS pending,
             COALESCE(SUM(status = 'In Progress'), 0) AS inProgress,
             COALESCE(SUM(status = 'Completed'), 0)   AS completed
      FROM tasks
    `).get();
    return { ...row };
  }

  function listTasks(options) {
    const { where, params } = buildFilters(options);
    const { total } = db.prepare(`SELECT COUNT(*) AS total FROM tasks ${where}`).get(...params);

    const direction = options.order === 'asc' ? 'ASC' : 'DESC';
    const rows = db.prepare(`
      SELECT * FROM tasks ${where}
      ORDER BY ${SORT_EXPRESSIONS[options.sortBy]} ${direction}, id ${direction}
      LIMIT ? OFFSET ?
    `).all(...params, options.limit, (options.page - 1) * options.limit);

    return {
      tasks: rows.map(toTask),
      pagination: {
        page: options.page,
        limit: options.limit,
        totalItems: total,
        totalPages: Math.max(1, Math.ceil(total / options.limit)),
      },
      summary: getSummary(),
    };
  }

  function getTask(id) {
    const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    if (!row) throw new AppError(404, `Task with ID ${id} was not found`);
    return toTask(row);
  }

  function createTask(task) {
    const now = new Date().toISOString();
    const result = db.prepare(`
      INSERT INTO tasks (title, description, status, priority, due_date, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(task.title, task.description, task.status, task.priority, task.dueDate, now, now);
    return getTask(Number(result.lastInsertRowid));
  }

  function updateTask(id, task) {
    getTask(id);
    db.prepare(`
      UPDATE tasks
      SET title = ?, description = ?, status = ?, priority = ?, due_date = ?, updated_at = ?
      WHERE id = ?
    `).run(task.title, task.description, task.status, task.priority, task.dueDate, new Date().toISOString(), id);
    return getTask(id);
  }

  function deleteTask(id) {
    const task = getTask(id);
    db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
    return task;
  }

  return { listTasks, getTask, createTask, updateTask, deleteTask };
}
