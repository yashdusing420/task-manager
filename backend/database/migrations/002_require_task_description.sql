BEGIN;

CREATE TABLE IF NOT EXISTS tasks_migration_description (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 100),
  description TEXT NOT NULL CHECK (length(trim(description)) BETWEEN 1 AND 1000),
  status      TEXT NOT NULL DEFAULT 'Pending'
              CHECK (status IN ('Pending', 'In Progress', 'Completed')),
  priority    TEXT NOT NULL DEFAULT 'Medium'
              CHECK (priority IN ('Low', 'Medium', 'High')),
  due_date    TEXT NOT NULL CHECK (due_date IS date(due_date)),
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

UPDATE tasks
SET description = 'No description'
WHERE description IS NULL OR length(trim(description)) = 0;

INSERT INTO tasks_migration_description
  (id, title, description, status, priority, due_date, created_at, updated_at)
SELECT id, title, description, status, priority, due_date, created_at, updated_at
FROM tasks;

DROP TABLE tasks;
ALTER TABLE tasks_migration_description RENAME TO tasks;

CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks (status);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks (priority);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks (due_date);
CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks (created_at);

COMMIT;
