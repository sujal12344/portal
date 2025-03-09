import { useQuery, UseQueryResult } from 'react-query';

export const dappStaticQueryKey = <K>(dapp: { getStatic: (key: K) => Promise<unknown> } | null, key: K): string[] => [
    `${dapp?.constructor.name}-static-${key}`,
];

const useDappStatic = <K, T>(dapp: { getStatic: (key: K) => Promise<T> } | null, key: K): UseQueryResult<T> =>
    useQuery(dappStaticQueryKey(dapp, key), async () => dapp?.getStatic(key), {
        enabled: dapp != null,
        staleTime: Infinity,
    });

export default useDappStatic;
