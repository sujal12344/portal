import { useQuery } from '@tanstack/react-query';

export const dappStaticQueryKey = <K>(dapp: { getStatic: (key: K) => Promise<unknown> } | null, key: K): string[] => [
    `${dapp?.constructor.name}-static-${key}`,
];

const useDappStatic = <K, T>(dapp: { getStatic: (key: K) => Promise<T> } | null, key: K) =>
    useQuery({
        queryKey: dappStaticQueryKey(dapp, key),
        queryFn: async () => dapp?.getStatic(key),
        enabled: dapp != null,
        staleTime: Infinity,
    });

export default useDappStatic;
