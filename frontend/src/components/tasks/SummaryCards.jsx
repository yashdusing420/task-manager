const CARDS = [
  { key: 'total', label: 'Total tasks', tone: 'total' },
  { key: 'pending', label: 'Pending', tone: 'pending' },
  { key: 'inProgress', label: 'In Progress', tone: 'in-progress' },
  { key: 'completed', label: 'Completed', tone: 'completed' },
];

export default function SummaryCards({ summary }) {
  return (
    <section className="summary" aria-label="Task summary">
      {CARDS.map(({ key, label, tone }) => (
        <div key={key} className={`summary-card tone-${tone}`} data-testid={`summary-${key}`}>
          <span className="muted">{label}</span>
          <strong>{summary ? summary[key] : '–'}</strong>
        </div>
      ))}
    </section>
  );
}
