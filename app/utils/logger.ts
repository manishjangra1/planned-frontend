/**
 * Development-only logging utility
 * Logs are suppressed in production to prevent information leakage
 */

const isDevelopment = process.env.NODE_ENV === 'development';

type LogLevel = 'log' | 'warn' | 'error' | 'info' | 'debug';

const createLogger = (level: LogLevel) => {
  return (...args: unknown[]) => {
    if (isDevelopment) {
      console[level](...args);
    }
  };
};

export const logger = {
  log: createLogger('log'),
  info: createLogger('info'),
  debug: createLogger('debug'),
  // warn and error are always logged (important for debugging production issues)
  warn: (...args: unknown[]) => console.warn(...args),
  error: (...args: unknown[]) => console.error(...args),
};

export default logger;
