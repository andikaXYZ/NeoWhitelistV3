// Production-safe logger utility
// In production, errors are sent to monitoring service instead of console

const isDevelopment = import.meta.env.DEV;

interface LoggerOptions {
  context?: string;
  metadata?: Record<string, unknown>;
}

class Logger {
  private static instance: Logger;

  private constructor() {}

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  error(message: string, error?: Error | unknown, options?: LoggerOptions): void {
    if (isDevelopment) {
      console.error(`[ERROR]${options?.context ? ` [${options.context}]` : ''} ${message}`, error);
      if (options?.metadata) {
        console.error('Metadata:', options.metadata);
      }
    } else {
      // In production, send to monitoring service (Sentry, LogRocket, etc.)
      // For now, we'll just suppress console logs
      this.sendToMonitoring('error', message, error, options);
    }
  }

  warn(message: string, options?: LoggerOptions): void {
    if (isDevelopment) {
      console.warn(`[WARN]${options?.context ? ` [${options.context}]` : ''} ${message}`);
    }
  }

  info(message: string, options?: LoggerOptions): void {
    if (isDevelopment) {
      console.log(`[INFO]${options?.context ? ` [${options.context}]` : ''} ${message}`);
    }
  }

  debug(message: string, data?: unknown): void {
    if (isDevelopment) {
      console.log(`[DEBUG] ${message}`, data);
    }
  }

  private sendToMonitoring(
    level: string,
    message: string,
    error?: Error | unknown,
    options?: LoggerOptions
  ): void {
    // TODO: Integrate with monitoring service
    // Example: Sentry.captureException(error, { level, tags: options?.context })
    // For now, store in memory or send to backend API

    // Fallback: Store critical errors in localStorage for debugging
    try {
      const errorLog = {
        timestamp: new Date().toISOString(),
        level,
        message,
        error: error instanceof Error ? error.message : String(error),
        context: options?.context,
        metadata: options?.metadata,
      };

      const logs = JSON.parse(localStorage.getItem('app_error_logs') || '[]');
      logs.push(errorLog);

      // Keep only last 50 errors
      if (logs.length > 50) {
        logs.shift();
      }

      localStorage.setItem('app_error_logs', JSON.stringify(logs));
    } catch (e) {
      // Silent fail - don't break app if logging fails
    }
  }
}

// Export singleton instance
export const logger = Logger.getInstance();

// Helper function to get error logs (for debugging in production)
export function getErrorLogs(): unknown[] {
  try {
    return JSON.parse(localStorage.getItem('app_error_logs') || '[]');
  } catch {
    return [];
  }
}

// Helper to clear error logs
export function clearErrorLogs(): void {
  localStorage.removeItem('app_error_logs');
}
