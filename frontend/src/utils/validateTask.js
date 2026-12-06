import { DESCRIPTION_MAX, TITLE_MAX } from './constants.js';

// Gives quick feedback in the form. The API validates everything again.
export function validateTask(values) {
  const errors = {};
  const title = values.title.trim();

  if (!title) errors.title = 'Title is required';
  else if ([...title].length > TITLE_MAX) errors.title = `Title must be at most ${TITLE_MAX} characters`;

  if (!values.description.trim()) {
    errors.description = 'Description is required';
  } else if ([...values.description.trim()].length > DESCRIPTION_MAX) {
    errors.description = `Description must be at most ${DESCRIPTION_MAX} characters`;
  }
  if (!values.dueDate) errors.dueDate = 'Enter a complete, valid due date';

  return errors;
}
