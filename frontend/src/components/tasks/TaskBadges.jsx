const toClassName = (value) => value.toLowerCase().replace(' ', '-');

export default function TaskBadges({ task }) {
  return (
    <div className="badges">
      <span className={`badge tone-${toClassName(task.status)}`}>{task.status}</span>
      <span className={`badge tone-${toClassName(task.priority)}`}>{task.priority} priority</span>
    </div>
  );
}
