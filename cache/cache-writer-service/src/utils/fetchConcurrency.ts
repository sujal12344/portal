const runWithConcurrency = async <T>(tasks: (() => Promise<T>)[], limit: number): Promise<T[]> => {
    const results: T[] = new Array(tasks.length);
    let currentIndex = 0;

    const worker = async () => {
        while (currentIndex < tasks.length) {
            const taskIndex = currentIndex++;
            results[taskIndex] = await tasks[taskIndex]();
        }
    };

    const workers = Array.from({ length: limit }, () => worker());
    await Promise.all(workers);

    return results;
};

export default runWithConcurrency;
