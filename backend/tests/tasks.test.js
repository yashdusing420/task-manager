import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, test } from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { seedDatabase } from '../database/seed.js';
import { createApp } from '../src/app.js';
import { createDatabase } from '../src/config/database.js';
import { createTaskService } from '../src/services/taskService.js';

let db;
let server;
let baseUrl;

beforeEach(async () => {
  db = createDatabase(':memory:');
  await new Promise((resolve) => {
    server = createApp(db).listen(0, '127.0.0.1', resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}/api/tasks`;
});

afterEach(async () => {
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  db.close();
});

const sample = (overrides = {}) => ({
  title: 'Write report',
  description: 'Quarterly numbers',
  status: 'Pending',
  priority: 'Medium',
  dueDate: '2027-01-15',
  ...overrides,
});

async function call(method, url = '', body) {
  const response = await fetch(baseUrl + url, {
    method,
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

async function create(overrides) {
  const result = await call('POST', '', sample(overrides));
  assert.equal(result.status, 201);
  return result.body.data;
}

const titles = (result) => result.body.data.map((task) => task.title);

describe('create', () => {
  test('creates a task with all fields', async () => {
    const task = await create();
    assert.equal(task.id, 1);
    assert.equal(task.title, 'Write report');
    assert.equal(task.dueDate, '2027-01-15');
    assert.ok(task.createdAt);
    assert.equal(task.updatedAt, task.createdAt);
  });

  test('applies defaults and trims text', async () => {
    const result = await call('POST', '', {
      title: '  Trim me  ',
      description: '  Description text  ',
      dueDate: '2027-02-01',
    });
    assert.equal(result.status, 201);
    assert.equal(result.body.data.title, 'Trim me');
    assert.equal(result.body.data.description, 'Description text');
    assert.equal(result.body.data.status, 'Pending');
    assert.equal(result.body.data.priority, 'Medium');
  });
});

describe('retrieve', () => {
  test('lists tasks with pagination and summary', async () => {
    await create();
    await create({ title: 'Second', status: 'Completed' });
    const result = await call('GET');
    assert.equal(result.status, 200);
    assert.equal(result.body.data.length, 2);
    assert.deepEqual(result.body.pagination, { page: 1, limit: 10, totalItems: 2, totalPages: 1 });
    assert.deepEqual(result.body.summary, { total: 2, pending: 1, inProgress: 0, completed: 1 });
  });

  test('returns one task by ID', async () => {
    const task = await create();
    const result = await call('GET', `/${task.id}`);
    assert.equal(result.status, 200);
    assert.deepEqual(result.body.data, task);
  });

  test('returns an empty list for an empty database', async () => {
    const result = await call('GET');
    assert.deepEqual(result.body.data, []);
    assert.equal(result.body.pagination.totalPages, 1);
    assert.deepEqual(result.body.summary, { total: 0, pending: 0, inProgress: 0, completed: 0 });
  });
});

describe('update and delete', () => {
  test('updates a task', async () => {
    const task = await create();
    const result = await call('PUT', `/${task.id}`, sample({ title: 'Changed', status: 'Completed' }));
    assert.equal(result.status, 200);
    assert.equal(result.body.data.title, 'Changed');
    assert.equal(result.body.data.status, 'Completed');
    assert.equal(result.body.data.createdAt, task.createdAt);
    assert.ok(result.body.data.updatedAt >= task.updatedAt);
  });

  test('requires status and priority on update', async () => {
    const task = await create();
    const result = await call('PUT', `/${task.id}`, { title: 'Only title', dueDate: '2027-01-01' });
    assert.equal(result.status, 400);
    assert.ok(result.body.error.details.status);
    assert.ok(result.body.error.details.priority);
  });

  test('requires description on update', async () => {
    const task = await create();
    const result = await call('PUT', `/${task.id}`, {
      title: 'Changed',
      description: '   ',
      status: 'Pending',
      priority: 'Low',
      dueDate: '2027-01-01',
    });
    assert.equal(result.status, 400);
    assert.ok(result.body.error.details.description);
  });

  test('deletes a task', async () => {
    const task = await create();
    assert.equal((await call('DELETE', `/${task.id}`)).status, 200);
    assert.equal((await call('GET', `/${task.id}`)).status, 404);
  });
});

describe('invalid input and missing tasks', () => {
  const invalidBodies = [
    ['missing title', { title: undefined }, 'title'],
    ['blank title', { title: '   ' }, 'title'],
    ['long title', { title: 'x'.repeat(101) }, 'title'],
    ['missing description', { description: undefined }, 'description'],
    ['blank description', { description: '   ' }, 'description'],
    ['non-text description', { description: 42 }, 'description'],
    ['long description', { description: 'x'.repeat(1001) }, 'description'],
    ['unknown status', { status: 'Done' }, 'status'],
    ['unknown priority', { priority: 'Urgent' }, 'priority'],
    ['missing due date', { dueDate: undefined }, 'dueDate'],
    ['impossible due date', { dueDate: '2027-02-30' }, 'dueDate'],
    ['wrong date format', { dueDate: '15/01/2027' }, 'dueDate'],
  ];

  for (const [name, overrides, field] of invalidBodies) {
    test(`rejects ${name}`, async () => {
      const result = await call('POST', '', sample(overrides));
      assert.equal(result.status, 400);
      assert.equal(result.body.success, false);
      assert.ok(result.body.error.details[field]);
    });
  }

  test('rejects malformed JSON', async () => {
    const result = await call('POST', '', '{"title":');
    assert.equal(result.status, 400);
    assert.equal(result.body.error.message, 'Request body contains invalid JSON');
  });

  test('rejects a request without a body', async () => {
    assert.equal((await call('POST')).status, 400);
  });

  test('returns 404 for missing task IDs', async () => {
    assert.equal((await call('GET', '/999')).status, 404);
    assert.equal((await call('PUT', '/999', sample())).status, 404);
    assert.equal((await call('DELETE', '/999')).status, 404);
  });

  test('returns 400 for malformed task IDs', async () => {
    for (const id of ['abc', '0', '-1', '1.5']) {
      assert.equal((await call('GET', `/${id}`)).status, 400, id);
    }
  });

  test('rejects invalid query parameters', async () => {
    const queries = ['status=Done', 'priority=Urgent', 'sortBy=id', 'order=up', 'page=0', 'limit=101', 'status=Pending&status=Completed'];
    for (const query of queries) {
      assert.equal((await call('GET', `?${query}`)).status, 400, query);
    }
  });

  test('returns JSON 404 for unknown API routes', async () => {
    const result = await call('GET', '/1/unknown');
    assert.equal(result.status, 404);
    assert.equal(result.body.success, false);
  });
});

describe('search and filters', () => {
  beforeEach(async () => {
    await create({ title: 'Math Assignment', status: 'Pending', priority: 'High' });
    await create({ title: 'History assignment', status: 'Completed', priority: 'Low' });
    await create({ title: 'Buy milk', status: 'Pending', priority: 'Low' });
    await create({ title: '100% done_list', status: 'In Progress', priority: 'Medium' });
  });

  test('searches titles case-insensitively', async () => {
    const result = await call('GET', '?search=ASSIGNMENT&sortBy=title&order=asc');
    assert.deepEqual(titles(result), ['History assignment', 'Math Assignment']);
  });

  test('treats % and _ as normal characters', async () => {
    assert.deepEqual(titles(await call('GET', '?search=%25')), ['100% done_list']);
    assert.deepEqual(titles(await call('GET', '?search=_')), ['100% done_list']);
  });

  test('is not vulnerable to SQL injection through search', async () => {
    const result = await call('GET', `?search=${encodeURIComponent("' OR 1=1 --")}`);
    assert.equal(result.status, 200);
    assert.equal(result.body.pagination.totalItems, 0);
  });

  test('filters by status', async () => {
    const result = await call('GET', '?status=Pending');
    assert.equal(result.body.pagination.totalItems, 2);
    assert.ok(result.body.data.every((task) => task.status === 'Pending'));
  });

  test('filters by priority', async () => {
    const result = await call('GET', '?priority=Low');
    assert.equal(result.body.pagination.totalItems, 2);
    assert.ok(result.body.data.every((task) => task.priority === 'Low'));
  });

  test('combines search and both filters', async () => {
    const result = await call('GET', '?search=assignment&status=Pending&priority=High');
    assert.deepEqual(titles(result), ['Math Assignment']);
    assert.equal(result.body.summary.total, 4);
  });
});

describe('sorting', () => {
  beforeEach(async () => {
    await create({ title: 'banana', priority: 'High', dueDate: '2027-03-01' });
    await create({ title: 'Apple', priority: 'Low', dueDate: '2027-05-01' });
    await create({ title: 'cherry', priority: 'Medium', dueDate: '2027-01-01' });
  });

  const cases = [
    ['title', ['Apple', 'banana', 'cherry']],
    ['dueDate', ['cherry', 'banana', 'Apple']],
    ['priority', ['Apple', 'cherry', 'banana']],
    ['createdAt', ['banana', 'Apple', 'cherry']],
  ];

  for (const [sortBy, ascending] of cases) {
    test(`sorts by ${sortBy} in both directions`, async () => {
      assert.deepEqual(titles(await call('GET', `?sortBy=${sortBy}&order=asc`)), ascending);
      assert.deepEqual(titles(await call('GET', `?sortBy=${sortBy}&order=desc`)), [...ascending].reverse());
    });
  }
});

describe('pagination', () => {
  beforeEach(async () => {
    for (let number = 1; number <= 12; number += 1) {
      await create({ title: `Task ${String(number).padStart(2, '0')}`, priority: number <= 7 ? 'High' : 'Low' });
    }
  });

  test('returns the requested page', async () => {
    const result = await call('GET', '?page=2&limit=5&sortBy=title&order=asc');
    assert.deepEqual(titles(result), ['Task 06', 'Task 07', 'Task 08', 'Task 09', 'Task 10']);
    assert.deepEqual(result.body.pagination, { page: 2, limit: 5, totalItems: 12, totalPages: 3 });
  });

  test('counts pages after filtering', async () => {
    const result = await call('GET', '?priority=High&page=2&limit=5');
    assert.equal(result.body.data.length, 2);
    assert.equal(result.body.pagination.totalPages, 2);
  });

  test('returns an empty page beyond the end', async () => {
    const result = await call('GET', '?page=9');
    assert.equal(result.status, 200);
    assert.deepEqual(result.body.data, []);
  });
});

describe('database', () => {
  test('backfills empty descriptions and preserves legacy tasks', () => {
    const directory = mkdtempSync(path.join(tmpdir(), 'tasks-migration-'));
    const file = path.join(directory, 'tasks.db');
    try {
      const legacy = new DatabaseSync(file);
      legacy.exec(`
        CREATE TABLE tasks (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT,
          status TEXT NOT NULL,
          priority TEXT NOT NULL,
          due_date TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        )
      `);
      legacy.prepare(`
        INSERT INTO tasks (title, description, status, priority, due_date, created_at, updated_at)
        VALUES (?, ?, 'Pending', 'Low', '2027-01-15', 'now', 'now')
      `).run('Legacy task', '   ');
      legacy.close();

      const migrated = createDatabase(file);
      const task = migrated.prepare("SELECT title, description FROM tasks WHERE title = 'Legacy task'").get();
      assert.equal(task.title, 'Legacy task');
      assert.equal(task.description, 'No description');
      assert.throws(() => migrated.prepare(`
        INSERT INTO tasks (title, description, status, priority, due_date, created_at, updated_at)
        VALUES ('Blank', '   ', 'Pending', 'Low', '2027-01-15', 'now', 'now')
      `).run());
      migrated.close();
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test('seeding twice does not create duplicates', () => {
    const first = seedDatabase(db);
    assert.ok(first > 10);
    assert.equal(seedDatabase(db), 0);
    assert.equal(db.prepare('SELECT COUNT(*) AS total FROM tasks').get().total, first);
  });

  test('constraints reject invalid rows', () => {
    const insert = db.prepare(`INSERT INTO tasks (title, description, status, priority, due_date, created_at, updated_at)
      VALUES (?, 'Valid description', ?, ?, ?, 'now', 'now')`);
    assert.throws(() => insert.run(' ', 'Pending', 'Low', '2027-01-01'));
    assert.throws(() => insert.run('a', 'Done', 'Low', '2027-01-01'));
    assert.throws(() => insert.run('a', 'Pending', 'Urgent', '2027-01-01'));
    assert.throws(() => insert.run('a', 'Pending', 'Low', 'tomorrow'));
    assert.throws(() => insert.run('a', 'Pending', 'Low', '2027-02-30'));
  });

  test('data persists after the database is reopened', () => {
    const directory = mkdtempSync(path.join(tmpdir(), 'tasks-'));
    const file = path.join(directory, 'tasks.db');
    try {
      const first = createDatabase(file);
      createTaskService(first).createTask(sample({ title: 'Persist me' }));
      first.close();
      const second = createDatabase(file);
      assert.equal(createTaskService(second).getTask(1).title, 'Persist me');
      second.close();
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
