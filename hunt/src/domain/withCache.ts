import Cache from '../structures/Cache';
//eslint-disable-next-line @typescript-eslint/no-explicit-any
const withCache = <Args extends any[], R>(fn: (...args: Args) => R, ttl: number): ((...args: Args) => R) => {
    const cache = new Cache({ ttl });

    return (...args: Args) => {
        if (!cache.data) {
            cache.data = fn(...args);
        }

        return cache.data;
    };
};

export default withCache;
