/**
 * @file Error type for failures that are reported to the client.
 */

/**
 * An error that is safe to show to the client.
 *
 * @param status HTTP status code
 * @param message text shown to the user
 * @param field request field at fault, or null
 */
export class AppError extends Error {
  constructor(
    public status: number,
    message: string,
    public field: string | null = null,
  ) {
    super(message);
  }
}
