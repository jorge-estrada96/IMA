type LogLevel = "info" | "warn" | "error" | "debug";

function serializeError(err: unknown): Record<string, string | undefined> {
  if (err instanceof Error) {
    return { name: err.name, message: err.message, stack: err.stack };
  }
  return { message: String(err) };
}

function format(
  level: LogLevel,
  message: string,
  meta?: Record<string, unknown>
): string {
  const ts = new Date().toISOString();
  const suffix =
    meta && Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : "";
  return `[${ts}] [${level.toUpperCase()}] ${message}${suffix}`;
}

export const logger = {
  info(message: string, meta?: Record<string, unknown>): void {
    console.log(format("info", message, meta));
  },

  warn(message: string, meta?: Record<string, unknown>): void {
    console.warn(format("warn", message, meta));
  },

  error(message: string, meta?: Record<string, unknown>): void {
    console.error(format("error", message, meta));
  },

  debug(message: string, meta?: Record<string, unknown>): void {
    console.debug(format("debug", message, meta));
  },

  /** Log an error with structured fields (message, stack when Error). */
  errorWithCause(message: string, err: unknown): void {
    console.error(format("error", message, serializeError(err)));
  },
};
