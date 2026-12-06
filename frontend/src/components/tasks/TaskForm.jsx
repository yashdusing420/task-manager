import { useState } from 'react';
import { DESCRIPTION_MAX, PRIORITIES, STATUSES, TITLE_MAX } from '../../utils/constants.js';
import { validateTask } from '../../utils/validateTask.js';

const EMPTY_TASK = { title: '', description: '', status: 'Pending', priority: 'Medium', dueDate: '' };

function Field({ label, error, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {error && <small className="field-error" role="alert">{error}</small>}
    </label>
  );
}

export default function TaskForm({ task, onSubmit, onCancel, onBusyChange }) {
  const [values, setValues] = useState(() => {
    const source = task ?? EMPTY_TASK;
    return Object.fromEntries(Object.keys(EMPTY_TASK).map((key) => [key, source[key]]));
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const bind = (name) => ({
    name,
    value: values[name],
    'aria-invalid': Boolean(errors[name]),
    onChange: (event) => {
      setValues((current) => ({ ...current, [name]: event.target.value }));
      setErrors((current) => ({ ...current, [name]: undefined }));
    },
  });

  const setBusy = (busy) => {
    setSaving(busy);
    onBusyChange(busy);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validateTask(values);
    setErrors(found);
    setFormError('');
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    try {
      await onSubmit(values);
    } catch (error) {
      setErrors(error.details ?? {});
      setFormError(error.message);
      setBusy(false);
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      {formError && <p className="form-error" role="alert">{formError}</p>}
      <Field label="Title *" error={errors.title}>
        <input type="text" maxLength={TITLE_MAX} data-autofocus {...bind('title')} />
      </Field>
      <Field label="Description *" error={errors.description}>
        <textarea rows="4" maxLength={DESCRIPTION_MAX} {...bind('description')} />
      </Field>
      <div className="form-row">
        <Field label="Status *" error={errors.status}>
          <select {...bind('status')}>{STATUSES.map((value) => <option key={value}>{value}</option>)}</select>
        </Field>
        <Field label="Priority *" error={errors.priority}>
          <select {...bind('priority')}>{PRIORITIES.map((value) => <option key={value}>{value}</option>)}</select>
        </Field>
        <Field label="Due date *" error={errors.dueDate}>
          <input type="date" max="9999-12-31" {...bind('dueDate')} />
        </Field>
      </div>
      <div className="form-actions">
        <button type="button" className="button" onClick={onCancel} disabled={saving}>Cancel</button>
        <button type="submit" className="button button-primary" disabled={saving}>
          {saving ? 'Saving…' : task ? 'Save changes' : 'Create task'}
        </button>
      </div>
    </form>
  );
}
