import { TimeoutException } from '../structures/exceptions';

export const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

export const attempt = <R>(
    fn: () => Promise<R>,
    {
        isResultSatisfies = () => true,
        interAttemptsSleepTime = 1,
        maxAttempts = 0,
        maxTimeout = 0,
    }: {
        isResultSatisfies?: (res: R) => boolean;
        interAttemptsSleepTime?: number;
        maxAttempts?: number;
        maxTimeout?: number;
    } = {},
): Promise<R | undefined> => {
    return new Promise<R | undefined>((res, rej) => {
        const status = { error: null, rejected: false };
        const timerId = setTimeout(() => {
            if (maxTimeout) {
                status.error = status.error ?? new TimeoutException('Attempts timeout');
                reject();
            }
        }, maxTimeout);

        async function resolve(result: Promise<R | undefined>) {
            const value = await result;
            clearTimeout(timerId);
            res(value);
        }

        function reject() {
            status.rejected = true;
            clearTimeout(timerId);
            rej(status.error);
        }

        const oneAttempt = async (attemptNumber = 1): Promise<R | undefined> => {
            if ((maxAttempts && attemptNumber >= maxAttempts) || status.rejected) {
                return undefined;
            }

            try {
                const result = await fn();

                if (isResultSatisfies(result)) {
                    return result;
                }

                await sleep(interAttemptsSleepTime);

                return oneAttempt(attemptNumber + 1);
            } catch (e) {
                status.error = e;
                if ((maxAttempts && attemptNumber + 1 >= maxAttempts) || status.rejected) {
                    reject();
                    return undefined;
                }

                await sleep(interAttemptsSleepTime);

                return oneAttempt(attemptNumber + 1);
            }
        };

        return resolve(oneAttempt());
    });
};

export const mapSequentially = async <T, R>(asyncFn: (entry: T) => Promise<R>, data: T[]): Promise<R[]> => {
    const mapped: R[] = [];

    for (const entry of data) {
        mapped.push(await asyncFn(entry));
    }

    return mapped;
};
