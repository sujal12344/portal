import { useQuery, type UseQueryResult } from 'react-query';

import { IRopeEggPriceWithSignature } from '$shared/types/ducks';

import duckHuntService from '$/services/api/duck-hunt';

export const useRopeEggPriceWithSignatureQueryKey = (address: addressId, eggId: string | undefined = ''): string[] => [
    'rope-egg-price-with-signature',
    address,
    eggId,
];

const useRopeEggPriceWithSignature = (
    { address, eggId }: { address: addressId; eggId: string | undefined },
    options: { deferred } = { deferred: false },
): UseQueryResult<IRopeEggPriceWithSignature> =>
    useQuery(
        useRopeEggPriceWithSignatureQueryKey(address, eggId),
        () => duckHuntService.fetchRopeEggPriceWithSignature({ address, eggId }),
        {
            enabled: !options.deferred && !!eggId,
            cacheTime: 0,
        },
    );

export default useRopeEggPriceWithSignature;
