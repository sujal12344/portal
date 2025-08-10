import { useQuery, UseQueryResult } from '@tanstack/react-query';

export const dappStaticQueryKey = <K>(dapp: { getStatic: (key: K) => Promise<unknown> } | null, key: K): string[] => [
    `${dapp?.constructor.name}-static-${key}`,
];

const useDappStatic = <K, T>(dapp: { getStatic: (key: K) => Promise<T> } | null, key: K): UseQueryResult<T> =>
    useQuery({
        queryKey: dappStaticQueryKey(dapp, key),
        queryFn: async () => {
            if (!dapp) return undefined as unknown as T;
            return dapp.getStatic(key);
        },
        enabled: dapp != null,
        staleTime: Infinity,
    });

export default useDappStatic;
