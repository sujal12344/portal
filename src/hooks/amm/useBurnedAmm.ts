import { useQuery, UseQueryResult } from 'react-query';

import { IDappAddress } from '$shared/types/burnedEggs';

import AMMPoolService from '$/services/api/AMM-pool';

const ammKey = (): string[] => ['amm-pool'];

const useBurnedAmm = (): UseQueryResult<IDappAddress[]> =>
    useQuery(ammKey(), async () => AMMPoolService.fetchAmmPool(), { staleTime: Infinity });

export default useBurnedAmm;
