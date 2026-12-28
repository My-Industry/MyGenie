export class AppError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields?: Record<string, string>,
    public headers?: Record<string, string>,
  ) {
    super(message);
  }
}

export const notFound = (what = "Resource") => new AppError(404, `${what} not found`);
export const unauthorized = () => new AppError(401, "Please log in to continue");

/** For pages: turns a 404 from a service into null, and lets every other error surface. */
export const orNull = <T>(promise: Promise<T>): Promise<T | null> =>
  promise.catch((error) => {
    if (error instanceof AppError && error.status === 404) return null;
    throw error;
  });
