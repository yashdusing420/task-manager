import { pathToFileURL } from 'node:url';
import { createDatabase } from '../src/config/database.js';
import { createTaskService } from '../src/services/taskService.js';

// [title, description, status, priority, days from today]
const SAMPLE_TASKS = [
  ['Submit college assignment', 'Upload the final PDF to the student portal.', 'Pending', 'High', 2],
  ['Prepare project presentation', 'Create slides covering architecture and demo.', 'In Progress', 'High', 4],
  ['Buy groceries', 'Milk, eggs, vegetables and rice.', 'Pending', 'Low', 1],
  ['Pay electricity bill', 'Pay online before the due date.', 'Completed', 'Medium', -3],
  ['Review pull requests', 'Check the open pull requests and leave comments.', 'In Progress', 'Medium', 0],
  ['Book train tickets', 'Compare timings and book the return journey.', 'Pending', 'Medium', 10],
  ['Update resume', 'Add recent projects and skills.', 'Pending', 'Low', 14],
  ['Practice SQL queries', 'Revise joins, grouping and indexes.', 'In Progress', 'Low', 6],
  ['Schedule team meeting', 'Agree on a time and share the agenda.', 'Completed', 'Low', -1],
  ['Fix login page bug', 'The submit button stays disabled after an error.', 'Pending', 'High', -2],
  ['Read React documentation', 'Focus on hooks and effects.', 'Completed', 'Medium', -7],
  ['Back up laptop files', 'Copy documents and photos to the external drive.', 'Pending', 'Medium', 8],
  ['Write unit tests', 'Cover validation and error cases.', 'In Progress', 'High', 3],
  ['Clean up workspace', 'Organize and clean the workspace.', 'Pending', 'Low', 5],
];

function dateFromToday(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const pad = (number) => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Inserts only the samples whose title is not already stored.
export function seedDatabase(db) {
  const service = createTaskService(db);
  const exists = db.prepare('SELECT 1 FROM tasks WHERE title = ?');
  let inserted = 0;

  db.exec('BEGIN');
  try {
    for (const [title, description, status, priority, days] of SAMPLE_TASKS) {
      if (exists.get(title)) continue;
      service.createTask({ title, description, status, priority, dueDate: dateFromToday(days) });
      inserted += 1;
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  return inserted;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const db = createDatabase();
  console.log(`Seed complete: ${seedDatabase(db)} sample task(s) added.`);
  db.close();
}
