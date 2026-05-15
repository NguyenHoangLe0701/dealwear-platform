import winston from 'winston';

export class Logger {
  private readonly logger: winston.Logger;

  constructor(private readonly context: string) {
    this.logger = winston.createLogger({
      level: 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.colorize(),
        winston.format.printf(({ timestamp, level, message }) => {
          return `[${timestamp}] ${level} [${this.context}]: ${message}`;
        })
      ),
      transports: [new winston.transports.Console()],
    });
  }

  info(message: string) {
    this.logger.info(message);
  }

  error(message: string, error?: any) {
    this.logger.error(`${message} ${error ? JSON.stringify(error) : ''}`);
  }

  warn(message: string) {
    this.logger.warn(message);
  }
}
