import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { ONE_HOUR } from '$shared/constants';

import ADDRESS from '$shared/constants/addresses';

const dappsListKey = ['dapps-list-key'];

type DappsListProps = {
    [key: string]: string | string[];
};

const useCraftData = (): UseQueryResult<DappsListProps> =>
    useQuery({
        queryKey: dappsListKey,
        queryFn: async () => Promise.resolve({ data: ADDRESS.PRODUCTION }),
        staleTime: ONE_HOUR,
        select: (response) => response.data,
    });

export default useCraftData;
