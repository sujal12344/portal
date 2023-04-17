import type { LogLevel } from 'waves-grpc-services-client';

export const withDate = (level: LogLevel, ...args: unknown[]) => [
    `[${new Date().toISOString()}][${level.toUpperCase()}]`,
    ...args,
];
