export function createTaskController(taskService) {
  return {
    list(req, res) {
      const { tasks, pagination, summary } = taskService.listTasks(res.locals.query);
      res.json({ success: true, data: tasks, pagination, summary });
    },

    get(req, res) {
      res.json({ success: true, data: taskService.getTask(res.locals.id) });
    },

    create(req, res) {
      const task = taskService.createTask(res.locals.task);
      res.status(201).json({ success: true, message: 'Task created successfully', data: task });
    },

    update(req, res) {
      const task = taskService.updateTask(res.locals.id, res.locals.task);
      res.json({ success: true, message: 'Task updated successfully', data: task });
    },

    remove(req, res) {
      const task = taskService.deleteTask(res.locals.id);
      res.json({ success: true, message: 'Task deleted successfully', data: task });
    },
  };
}
