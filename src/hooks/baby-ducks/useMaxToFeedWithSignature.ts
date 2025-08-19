import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { ONE_SECOND } from '$shared/constants';
import type { IMaxToFeedWithSignature } from '$shared/types';

import babyDuckService from '$/services/api/baby-duck';

export const maxToFeedWithSignatureQueryKey = (address: addressId): string[] => [
    'duckling-max-to-feed-with-signature',
    address,
];

const useMaxToFeedWithSignature = (
    address: addressId,
    options: { deferred } = { deferred: false },
): UseQueryResult<IMaxToFeedWithSignature> =>
    useQuery({
        queryKey: maxToFeedWithSignatureQueryKey(address),
        queryFn: async () => babyDuckService.fetchMaxToFeedWithSignature(address),
        enabled: !options.deferred,
        staleTime: ONE_SECOND,
    });

export default useMaxToFeedWithSignature;
