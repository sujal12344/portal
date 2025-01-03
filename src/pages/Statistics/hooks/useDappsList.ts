import { useQuery, type UseQueryResult } from 'react-query';

import { ONE_HOUR } from '$shared/constants';
import { urlString } from '$shared/utils';

import helperService from '$/services/api/helper';
import { API_URL } from '$/constants';
import ADDRESS from '$shared/constants/addresses';

const dappsListKey = ['dapps-list-key'];

type DappsListProps = {
    [key: string]: string | string[];
};

const useCraftData = (): UseQueryResult<DappsListProps> =>
    useQuery(dappsListKey, () => Promise.resolve({ data: ADDRESS.PRODUCTION }), {
        staleTime: ONE_HOUR,
        select: (response) => response.data,
    });

export default useCraftData;
