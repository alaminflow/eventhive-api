export type TErrorItem = { field: string; message: string };

class AppError extends Error {
  statusCode: number;
  errors?: TErrorItem[];

  constructor(statusCode: number, message: string, errors?: TErrorItem[]) {
    super(message);
    this.statusCode = statusCode;
    if (errors) this.errors = errors;
    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
