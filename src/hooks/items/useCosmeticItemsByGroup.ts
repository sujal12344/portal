import { useQuery } from '@tanstack/react-query';

import { ONE_SECOND } from '$shared/constants';

import artefactService from '$/services/api/artefact';

const cosmeticItemsByGroupQueryKey = (addressId: addressId): string[] => ['cosmetic-items', addressId];

const useCosmeticItemsByGroup = (addressId: addressId) =>
    useQuery({
        queryKey: cosmeticItemsByGroupQueryKey(addressId),
        queryFn: async () => artefactService.fetchCosmeticsOnAddressByGroup(addressId),
        staleTime: 20 * ONE_SECOND,
    });

export default useCosmeticItemsByGroup;
