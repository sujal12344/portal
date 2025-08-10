import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { HatchingAnimalsParamsNew } from '$shared/types/animals';

import breedingService from '$/services/api/breeding';
import canineBreedingService from '$/services/api/canines-breeding';
import felineBreedingService from '$/services/api/feline-breeding';
import turtlesBreedingService from '$/services/api/turtles-breeding';
import eaglesBreedingService from '$/services/api/eagles-breeding/instance';

export const breedingEaglesQueryKey = (address: addressId): string[] => ['breeding-eagles', address];

export const useBreedingEagles = (address: addressId): UseQueryResult<HatchingAnimalsParamsNew[]> =>
    useQuery({
        queryKey: breedingEaglesQueryKey(address),
        queryFn: async () => eaglesBreedingService.fetchBreedingAnimalsParams(address),
        staleTime: Infinity,
    });
export const breedingCaninesQueryKey = (address: addressId): string[] => ['breeding-canines', address];

export const useBreedingCanines = (address: addressId): UseQueryResult<HatchingAnimalsParamsNew[]> =>
    useQuery({
        queryKey: breedingCaninesQueryKey(address),
        queryFn: async () => canineBreedingService.fetchBreedingAnimalsParams(address),
        staleTime: Infinity,
    });

export const breedingFelinesQueryKey = (address: addressId): string[] => ['breeding-felines', address];

export const useBreedingFelines = (address: addressId): UseQueryResult<HatchingAnimalsParamsNew[]> =>
    useQuery({
        queryKey: breedingFelinesQueryKey(address),
        queryFn: async () => felineBreedingService.fetchBreedingAnimalsParams(address),
        staleTime: Infinity,
    });

const breedingTurtlesQueryKey = (address: addressId): string[] => ['breeding-turtles', address];

export const useBreedingTurtles = (address: addressId): UseQueryResult<HatchingAnimalsParamsNew[]> =>
    useQuery({
        queryKey: breedingTurtlesQueryKey(address),
        queryFn: async () => turtlesBreedingService.fetchBreedingAnimalsParams(address),
        staleTime: Infinity,
    });

const breedingDucksQueryKey = (address: addressId): string[] => ['breeding-ducks', address];

export const useBreedingDucks = (address: addressId): UseQueryResult<HatchingAnimalsParamsNew[]> =>
    useQuery({
        queryKey: breedingDucksQueryKey(address),
        queryFn: async () => breedingService.fetchBreedingAnimalsParams(address),
        staleTime: Infinity,
    });
