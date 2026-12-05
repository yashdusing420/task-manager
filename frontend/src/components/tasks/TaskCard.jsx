import { formatDate, isOverdue } from '../../utils/formatDate.js';
import TaskBadges from './TaskBadges.jsx';

export default function TaskCard({ task, onView, onEdit, onDelete }) {
  const overdue = isOverdue(task);

  return (
    <li className="task-card">
      <div className="task-main">
        <h3 className="break-text">{task.title}</h3>
        <p className="task-description muted break-text">{task.description || 'No description'}</p>
        <TaskBadges task={task} />
        <p className={`due-date${overdue ? ' overdue' : ''}`}>
          Due {formatDate(task.dueDate)}
          {overdue && ' (overdue)'}
        </p>
      </div>
      <div className="task-actions">
        <button type="button" className="button" onClick={() => onView(task)}>View</button>
        <button type="button" className="button" onClick={() => onEdit(task)}>Edit</button>
        <button type="button" className="button button-danger-outline" onClick={() => onDelete(task)}>Delete</button>
      </div>
    </li>
  );
}
