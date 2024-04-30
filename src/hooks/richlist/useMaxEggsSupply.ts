import { useQuery, type UseQueryResult } from 'react-query';

import { ONE_HOUR } from '$shared/constants';

import richlistService from '$/services/api/richlist';

const maxEggsSupplyKey = ['max-eggs-supply-key'];

const useMaxEggsSupply = (): UseQueryResult<number> =>
    useQuery(maxEggsSupplyKey, () => richlistService.fetchMaxEggsSupply(), {
        staleTime: ONE_HOUR,
    });

export default useMaxEggsSupply;
