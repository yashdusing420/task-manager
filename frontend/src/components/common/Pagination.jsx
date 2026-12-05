export default function Pagination({ page, totalPages, totalItems, onChange, disabled }) {
  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" className="button" disabled={disabled || page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      <span>
        Page <strong>{page}</strong> of <strong>{totalPages}</strong>
        <span className="muted"> · {totalItems} {totalItems === 1 ? 'task' : 'tasks'}</span>
      </span>
      <button type="button" className="button" disabled={disabled || page >= totalPages} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </nav>
  );
}
