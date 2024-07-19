import { useQuery, UseQueryResult } from 'react-query';

import { HatchingAnimalsParams } from '$shared/types/animals';

import canineBreedingService from '$/services/api/canines-breeding';
import turtlesBreedingService from '$/services/api/turtles-breeding';
import felineBreedingService from '$/services/api/feline-breeding';

export const breedingCaninesQueryKey = (address: addressId): string[] => ['breeding-canines', address];

export const useBreedingCanines = (address: addressId): UseQueryResult<HatchingAnimalsParams[]> =>
    useQuery(breedingCaninesQueryKey(address), () => canineBreedingService.fetchBreedingAnimalsParams(address), {
        staleTime: Infinity,
    });

export const breedingFelinesQueryKey = (address: addressId): string[] => ['breeding-felines', address];

export const useBreedingFelines = (address: addressId): UseQueryResult<HatchingAnimalsParams[]> =>
    useQuery(breedingFelinesQueryKey(address), () => felineBreedingService.fetchBreedingAnimalsParams(address), {
        staleTime: Infinity,
    });

export const breedingTurtlesQueryKey = (address: addressId): string[] => ['breeding-turtles', address];

export const useBreedingTurtles = (address: addressId): UseQueryResult<HatchingAnimalsParams[]> =>
    useQuery(breedingTurtlesQueryKey(address), () => turtlesBreedingService.fetchActiveBreedingList(address), {
        staleTime: Infinity,
    });
