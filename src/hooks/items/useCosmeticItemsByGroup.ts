import { useQuery, UseQueryResult } from 'react-query';

import { ONE_SECOND } from '$shared/constants';
import { AssetDetails, DuckConnectionType } from '$shared/types';

import artefactService from '$/services/api/artefact';

const cosmeticItemsByGroupQueryKey = (addressId: addressId): string[] => ['cosmetic-items', addressId];

const useCosmeticItemsByGroup = (addressId: addressId): UseQueryResult<Record<DuckConnectionType, AssetDetails[]>> =>
    useQuery(
        cosmeticItemsByGroupQueryKey(addressId),
        async () => artefactService.fetchCosmeticsOnAddressByGroup(addressId),
        {
            staleTime: 20 * ONE_SECOND,
        },
    );

export default useCosmeticItemsByGroup;
