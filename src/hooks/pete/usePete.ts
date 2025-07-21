import { useQuery } from '@tanstack/react-query';

import peteService from '$/services/api/pete';

export const peteQueryKey = (nftId: assetId): string[] => ['petes', nftId];

const peteStakedTokenQueryKey = (addressId: addressId): string[] => ['peteStaked', addressId];

const peteToClaimTokenQueryKey = (addressId: addressId): string[] => ['peteClaim', addressId];

const peteStakedNftQueyKey = (addressId: addressId): string[] => ['peteStakedNft', addressId];

const peteNFTClaimQueryKey = (addressId: addressId): string[] => ['peteNFTClaim', addressId];

const usePete = (nftId: nftId) =>
    useQuery({
        queryKey: peteQueryKey(nftId),
        queryFn: async () => peteService.getPeteDetails(nftId),
        staleTime: 120000,
    });

export const usePeteStakedToken = (addressId: addressId) =>
    useQuery({
        queryKey: peteStakedTokenQueryKey(addressId),
        queryFn: async () => peteService.getPeteStakedToken(addressId),
        staleTime: 120000,
    });

export const usePeteClaimStakedToken = (addressId: addressId) =>
    useQuery({
        queryKey: peteToClaimTokenQueryKey(addressId),
        queryFn: async () => peteService.getPeteClaimAvaliable(addressId),
        staleTime: 120000,
    });

export const usePeteStakedNft = (addressId: addressId) =>
    useQuery({
        queryKey: peteStakedNftQueyKey(addressId),
        queryFn: async () => peteService.getUserPeteStakedNft(addressId),
        staleTime: 120000,
    });

export const usePeteClaimNFTAvailable = (addressId: addressId) =>
    useQuery({
        queryKey: peteNFTClaimQueryKey(addressId),
        queryFn: async () => peteService.getNFTAvailableClaimPete(addressId),
        staleTime: 120000,
    });

export default usePete;
