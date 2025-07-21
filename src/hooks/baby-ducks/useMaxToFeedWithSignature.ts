import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { ONE_MINUTE } from '$shared/constants';
import type { IMaxToFeedWithSignature } from '$shared/types';

import babyDuckService from '$/services/api/baby-duck';

export const maxToFeedWithSignatureQueryKey = (address: addressId): string[] => [
    'duckling-max-to-feed-with-signature',
    address,
];

const useMaxToFeedWithSignature = (
    address: addressId,
    options: { deferred?: boolean } = { deferred: false },
): UseQueryResult<IMaxToFeedWithSignature, Error> =>
    useQuery<IMaxToFeedWithSignature, Error>({
        queryKey: maxToFeedWithSignatureQueryKey(address),
        queryFn: async () => babyDuckService.fetchMaxToFeedWithSignature(address),
        enabled: !options.deferred,
        staleTime: ONE_MINUTE,
    });

export default useMaxToFeedWithSignature;
