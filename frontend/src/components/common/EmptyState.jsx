export default function EmptyState({ title, message, children, isError = false }) {
  return (
    <div className={`empty-state${isError ? ' is-error' : ''}`} role={isError ? 'alert' : undefined}>
      <h2>{title}</h2>
      <p>{message}</p>
      {children}
    </div>
  );
}
