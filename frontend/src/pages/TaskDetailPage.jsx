import { useState } from 'react';
import EmptyState from '../components/common/EmptyState.jsx';
import Loader from '../components/common/Loader.jsx';
import TaskBadges from '../components/tasks/TaskBadges.jsx';
import TaskDialogs from '../components/tasks/TaskDialogs.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { taskApi } from '../services/taskApi.js';
import { formatDate, formatDateTime, isOverdue } from '../utils/formatDate.js';

export default function TaskDetailPage({ id, navigate, showToast }) {
  const { data, error, loading, reload } = useAsync((signal) => taskApi.get(id, signal), id);
  const [dialog, setDialog] = useState(null);
  const task = data?.data;

  // Going back in history keeps the list's search, filters and page.
  const goBack = () => {
    if (window.history.state?.fromList) window.history.back();
    else navigate('/');
  };

  const renderContent = () => {
    if (error) {
      const missing = error.status === 404 || error.status === 400;
      return (
        <EmptyState isError title={missing ? 'Task not found' : 'Could not load the task'} message={error.message}>
          {!missing && <button type="button" className="button button-primary" onClick={reload}>Try again</button>}
        </EmptyState>
      );
    }
    if (!task) return <Loader label="Loading task…" />;

    return (
      <article className="detail-card" aria-busy={loading}>
        <h1 className="break-text">{task.title}</h1>
        <TaskBadges task={task} />
        <p className="description-full break-text">{task.description || 'No description'}</p>
        <dl className="detail-list">
          <div><dt>Task ID</dt><dd>{task.id}</dd></div>
          <div>
            <dt>Due date</dt>
            <dd className={isOverdue(task) ? 'overdue' : undefined}>
              {formatDate(task.dueDate)}{isOverdue(task) && ' (overdue)'}
            </dd>
          </div>
          <div><dt>Created at</dt><dd>{formatDateTime(task.createdAt)}</dd></div>
          <div><dt>Updated at</dt><dd>{formatDateTime(task.updatedAt)}</dd></div>
        </dl>
        <div className="form-actions">
          <button type="button" className="button" onClick={() => setDialog({ type: 'edit', task })}>Edit</button>
          <button type="button" className="button button-danger-outline" onClick={() => setDialog({ type: 'delete', task })}>
            Delete
          </button>
        </div>
      </article>
    );
  };

  return (
    <>
      <button type="button" className="button back-button" onClick={goBack}>← Back to tasks</button>
      {renderContent()}
      <TaskDialogs dialog={dialog} showToast={showToast} onClose={() => setDialog(null)}
        onSaved={() => { setDialog(null); reload(); }}
        onDeleted={goBack}
        onMissing={() => { setDialog(null); reload(); }} />
    </>
  );
}
