import TaskCard from './TaskCard.jsx';

export default function TaskList({ tasks, ...actions }) {
  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} {...actions} />
      ))}
    </ul>
  );
}
