import type { UseQueryOptions } from 'react-query';

export type QueryOptions<D = unknown> = Omit<UseQueryOptions<D, unknown, D, string[]>, 'queryKey' | 'queryFn'>;
