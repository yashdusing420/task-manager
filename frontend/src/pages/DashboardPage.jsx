import { useEffect, useState } from 'react';
import EmptyState from '../components/common/EmptyState.jsx';
import Loader from '../components/common/Loader.jsx';
import Pagination from '../components/common/Pagination.jsx';
import SummaryCards from '../components/tasks/SummaryCards.jsx';
import TaskDialogs from '../components/tasks/TaskDialogs.jsx';
import TaskList from '../components/tasks/TaskList.jsx';
import TaskToolbar from '../components/tasks/TaskToolbar.jsx';
import { useTasks } from '../hooks/useTasks.js';
import { DEFAULT_FILTERS } from '../utils/constants.js';
import { readFilters, toQueryString } from '../utils/filters.js';

export default function DashboardPage({ search, navigate, showToast }) {
  const filters = readFilters(search);
  const { data, error, loading, reload } = useTasks(filters);
  const [dialog, setDialog] = useState(null);

  const goTo = (next) => navigate(`/${toQueryString(next)}`, { replace: true });

  // Changing search, filters or sorting always returns to the first page.
  const changeFilters = (changes) => {
    goTo({ ...readFilters(window.location.search), page: 1, ...changes });
  };

  // For example, after deleting the only task on the last page.
  const pagination = data?.pagination;
  const pageTooHigh =
    !loading && pagination?.page === filters.page && pagination.page > pagination.totalPages;
  useEffect(() => {
    if (pageTooHigh) goTo({ ...filters, page: pagination.totalPages });
  }, [pageTooHigh]);

  const closeAndReload = () => {
    setDialog(null);
    reload();
  };

  const isFiltered = Boolean(filters.search.trim() || filters.status || filters.priority);

  const renderTasks = () => {
    if (error) {
      return (
        <EmptyState isError title="Could not load tasks" message={error.message}>
          <button type="button" className="button button-primary" onClick={reload}>Try again</button>
        </EmptyState>
      );
    }
    if (!data || data.pagination.page > data.pagination.totalPages) return <Loader label="Loading tasks…" />;
    if (data.data.length === 0) {
      return isFiltered ? (
        <EmptyState title="No matching tasks" message="Try a different search or filter." />
      ) : (
        <EmptyState title="No tasks yet" message="Select “Add task” to create your first one." />
      );
    }
    return (
      <>
        <TaskList tasks={data.data}
          onView={(task) => navigate(`/tasks/${task.id}`, { state: { fromList: true } })}
          onEdit={(task) => setDialog({ type: 'edit', task })}
          onDelete={(task) => setDialog({ type: 'delete', task })} />
        <Pagination {...data.pagination} disabled={loading} onChange={(page) => goTo({ ...filters, page })} />
      </>
    );
  };

  return (
    <>
      <div className="page-heading">
        <h1>Dashboard</h1>
        <button type="button" className="button button-primary" onClick={() => setDialog({ type: 'create' })}>
          + Add task
        </button>
      </div>

      <SummaryCards summary={data?.summary} />
      <TaskToolbar filters={filters} onChange={changeFilters} onReset={() => goTo(DEFAULT_FILTERS)} />

      <section aria-label="Tasks" aria-busy={loading}>
        {loading && data && <Loader label="Updating…" />}
        {renderTasks()}
      </section>

      <TaskDialogs dialog={dialog} onClose={() => setDialog(null)} onSaved={closeAndReload}
        onDeleted={closeAndReload} onMissing={closeAndReload} showToast={showToast} />
    </>
  );
}
