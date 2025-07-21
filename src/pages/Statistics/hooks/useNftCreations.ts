import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { ONE_HOUR } from '$shared/constants';
import { urlString } from '$shared/utils';

import helperService from '$/services/api/helper';
import { API_URL } from '$/constants';
import { NftsCreationByDate } from '$shared/types/statistics';

const nftsCreationQueryKey = ['nfts-creaation-key'];

const useNftsCreations = (): UseQueryResult<NftsCreationByDate> =>
    useQuery({
        queryKey: nftsCreationQueryKey,
        queryFn: async () => helperService.http.get(urlString(`${API_URL}/v1/statistics/wallets/nfts-creation`)),
        staleTime: ONE_HOUR,
        select: (response) => response.data,
    });

export default useNftsCreations;
