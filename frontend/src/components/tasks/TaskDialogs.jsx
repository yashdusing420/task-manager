import { useRef } from 'react';
import { taskApi } from '../../services/taskApi.js';
import ConfirmDialog from '../common/ConfirmDialog.jsx';
import Modal from '../common/Modal.jsx';
import TaskForm from './TaskForm.jsx';

// The create/edit and delete dialogs, shared by both pages.
export default function TaskDialogs({ dialog, onClose, onSaved, onDeleted, onMissing, showToast }) {
  const saving = useRef(false);

  if (!dialog) return null;
  const { type, task } = dialog;

  const close = () => {
    if (!saving.current) onClose();
  };

  const save = async (values) => {
    const result = task ? await taskApi.update(task.id, values) : await taskApi.create(values);
    saving.current = false;
    showToast(result.message);
    onSaved(result.data);
  };

  const remove = async () => {
    try {
      const result = await taskApi.remove(task.id);
      showToast(result.message);
      onDeleted();
    } catch (error) {
      showToast(error.message, 'error');
      if (error.status === 404) onMissing();
      else onClose();
    }
  };

  if (type === 'delete') {
    return (
      <ConfirmDialog title="Delete task?" confirmLabel="Delete task" onConfirm={remove} onCancel={onClose}
        message={`"${task.title}" will be permanently deleted.`} />
    );
  }

  return (
    <Modal title={task ? 'Edit task' : 'Add task'} onClose={close}>
      <TaskForm task={task} onSubmit={save} onCancel={close}
        onBusyChange={(busy) => { saving.current = busy; }} />
    </Modal>
  );
}
