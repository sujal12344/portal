import { log } from './logger';

export const getTimeDiffInHours = (start: Date, end: Date) => {
    const diff = end.getTime() - start.getTime();
    return Math.floor(Math.abs(diff / 3_600_000));
};

export const measureTimeSpent = (): {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    start: (...logText: any[]) => void;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    logTime: (formatLog: (spent: { total; fromLast }) => any | any[]) => void;
} => {
    if (!process.env.TIME_MEASURMENTS) {
        return { start: () => void 0, logTime: () => void 0 };
    }
    let start = Date.now();
    let previous = start;

    return {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        start: (...logText: any[]) => {
            start = Date.now();
            previous = start;
            log(...logText);
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        logTime: (formatLog: (spent: { total; fromLast }) => any | any[]) => {
            const text = formatLog({ total: (Date.now() - start) / 1000, fromLast: (Date.now() - previous) / 1000 });
            previous = Date.now();
            if (Array.isArray(text)) {
                return log(...text);
            }
            log(text);
        },
    };
};
