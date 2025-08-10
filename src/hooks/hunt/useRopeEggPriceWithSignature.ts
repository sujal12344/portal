import { useQuery } from '@tanstack/react-query';

import duckHuntService from '$/services/api/duck-hunt';

const useRopeEggPriceWithSignatureQueryKey = (address: addressId, eggId: string | undefined = ''): string[] => [
    'rope-egg-price-with-signature',
    address,
    eggId,
];

const useRopeEggPriceWithSignature = (
    { address, eggId }: { address: addressId; eggId: string | undefined },
    options: { deferred } = { deferred: false },
) => {
    return useQuery({
        queryKey: useRopeEggPriceWithSignatureQueryKey(address, eggId),
        queryFn: async () => duckHuntService.fetchRopeEggPriceWithSignature({ address, eggId }),
        enabled: !options.deferred && !!eggId,
        gcTime: 0,
    });
};

export default useRopeEggPriceWithSignature;
