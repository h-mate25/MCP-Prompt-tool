export class Logger {
  private context: string;

  constructor(context: string) {
    this.context = context;
  }

  info(message: string, data?: any) {
    console.error(`[${this.context}] INFO: ${message}`, data || "");
  }

  error(message: string, error?: any) {
    console.error(`[${this.context}] ERROR: ${message}`, error || "");
  }

  debug(message: string, data?: any) {
    console.error(`[${this.context}] DEBUG: ${message}`, data || "");
  }

  warn(message: string, data?: any) {
    console.error(`[${this.context}] WARN: ${message}`, data || "");
  }
}
