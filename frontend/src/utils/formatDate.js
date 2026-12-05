const DATE_FORMAT = { day: 'numeric', month: 'short', year: 'numeric' };

// A due date has no time, so build it in local time to avoid shifting by a day.
export function formatDate(value) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', DATE_FORMAT);
}

export function formatDateTime(value) {
  return new Date(value).toLocaleString('en-GB', { ...DATE_FORMAT, hour: '2-digit', minute: '2-digit' });
}

export function isOverdue(task) {
  const now = new Date();
  const pad = (number) => String(number).padStart(2, '0');
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  return task.status !== 'Completed' && task.dueDate < today;
}
