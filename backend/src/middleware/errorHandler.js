export class AppError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function notFoundHandler(req, res, next) {
  next(new AppError(404, 'API endpoint not found'));
}

// Express recognises error handlers by their four arguments.
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let status = err.status || 500;
  let message = err.message;

  if (err.type === 'entity.parse.failed') {
    message = 'Request body contains invalid JSON';
  } else if (err.type === 'entity.too.large') {
    message = 'Request body is too large';
  }

  if (status >= 500) {
    console.error(err);
    status = 500;
    message = 'Something went wrong on the server';
  }

  const error = { message };
  if (err.details) error.details = err.details;
  res.status(status).json({ success: false, error });
}
