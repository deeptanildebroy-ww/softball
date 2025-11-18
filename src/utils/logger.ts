// all logger function define here
export class LoggerService {
    private isDebug: boolean;

    constructor() {
        this.isDebug = __DEV__;
    }

    log(...args: unknown[]): void {
        if (this.isDebug) {
            console.log('[LOG]:', ...args);
        }
    }

    warn(...args: unknown[]): void {
        if (this.isDebug) {
            console.warn('[WARN]:', ...args);
        }
    }

    error(...args: unknown[]): void {
        if (this.isDebug) {
            console.error('[ERROR]:', ...args);
        }
    }

    info(...args: unknown[]): void {
        if (this.isDebug) {
            console.info('[INFO]:', ...args);
        }
    }

    debug(...args: unknown[]): void {
        if (this.isDebug) {
            console.debug('[DEBUG]:', ...args);
        }
    }
}

export const Logger = new LoggerService();

// usage
// Logger.log('This is a regular log');
// Logger.warn('Something might be wrong');
// Logger.error('This is an error log');
// Logger.info('Just an info log');
// Logger.debug('Debugging details here');