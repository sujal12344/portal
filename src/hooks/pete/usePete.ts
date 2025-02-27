import { useQuery, type UseQueryResult } from 'react-query';

import { IPete, PeteStakedNft } from '$shared/types/cache-api/pete';

import peteService from '$/services/api/pete';

export const peteQueryKey = (nftId: assetId): string[] => ['petes', nftId];

const peteStakedTokenQueryKey = (addressId: addressId): string[] => ['peteStaked', addressId];

const peteToClaimTokenQueryKey = (addressId: addressId): string[] => ['peteClaim', addressId];

const peteStakedNftQueyKey = (addressId: addressId): string[] => ['peteStakedNft', addressId];

const peteNFTClaimQueryKey = (addressId: addressId): string[] => ['peteNFTClaim', addressId];

const usePete = (nftId: nftId): UseQueryResult<IPete> =>
    useQuery(peteQueryKey(nftId), async () => peteService.getPeteDetails(nftId), { staleTime: 120000 });

export const usePeteStakedToken = (addressId: addressId): UseQueryResult<number> =>
    useQuery(peteStakedTokenQueryKey(addressId), async () => peteService.getPeteStakedToken(addressId), {
        staleTime: 120000,
    });

export const usePeteClaimStakedToken = (addressId: addressId): UseQueryResult<number> =>
    useQuery(peteToClaimTokenQueryKey(addressId), async () => peteService.getPeteClaimAvaliable(addressId), {
        staleTime: 120000,
    });

export const usePeteStakedNft = (addressId: addressId): UseQueryResult<PeteStakedNft[]> =>
    useQuery(peteStakedNftQueyKey(addressId), async () => peteService.getUserPeteStakedNft(addressId), {
        staleTime: 120000,
    });

export const usePeteClaimNFTAvailable = (addressId: addressId): UseQueryResult<number> =>
    useQuery(peteNFTClaimQueryKey(addressId), async () => peteService.getNFTAvailableClaimPete(addressId), {
        staleTime: 120000,
    });

export default usePete;
