type LogLevel = "info" | "error" | "warn" | "debug";
export declare const logger: {
    log: (level: LogLevel, message: string, details?: any) => void;
    info: (msg: string, details?: any) => void;
    error: (msg: string, details?: any) => void;
    warn: (msg: string, details?: any) => void;
    debug: (msg: string, details?: any) => void;
};
export {};
//# sourceMappingURL=logger.d.ts.map