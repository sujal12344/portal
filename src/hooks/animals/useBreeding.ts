import { useQuery, UseQueryResult } from 'react-query';

import { HatchingAnimalsParams } from '$shared/types/animals';

import breedingService from '$/services/api/breeding';
import canineBreedingService from '$/services/api/canines-breeding';
import felineBreedingService from '$/services/api/feline-breeding';
import turtlesBreedingService from '$/services/api/turtles-breeding';
import eaglesBreedingService from '$/services/api/eagles-breeding/instance';

export const breedingEaglesQueryKey = (address: addressId): string[] => ['breeding-eagles', address];

export const useBreedingEagles = (address: addressId): UseQueryResult<HatchingAnimalsParams[]> =>
    useQuery(breedingEaglesQueryKey(address), async () => eaglesBreedingService.fetchBreedingAnimalsParams(address), {
        staleTime: Infinity,
    });
export const breedingCaninesQueryKey = (address: addressId): string[] => ['breeding-canines', address];

export const useBreedingCanines = (address: addressId): UseQueryResult<HatchingAnimalsParams[]> =>
    useQuery(breedingCaninesQueryKey(address), async () => canineBreedingService.fetchBreedingAnimalsParams(address), {
        staleTime: Infinity,
    });

export const breedingFelinesQueryKey = (address: addressId): string[] => ['breeding-felines', address];

export const useBreedingFelines = (address: addressId): UseQueryResult<HatchingAnimalsParams[]> =>
    useQuery(breedingFelinesQueryKey(address), async () => felineBreedingService.fetchBreedingAnimalsParams(address), {
        staleTime: Infinity,
    });

const breedingTurtlesQueryKey = (address: addressId): string[] => ['breeding-turtles', address];

export const useBreedingTurtles = (address: addressId): UseQueryResult<HatchingAnimalsParams[]> =>
    useQuery(breedingTurtlesQueryKey(address), async () => turtlesBreedingService.fetchBreedingAnimalsParams(address), {
        staleTime: Infinity,
    });

const breedingDucksQueryKey = (address: addressId): string[] => ['breeding-ducks', address];

export const useBreedingDucks = (address: addressId): UseQueryResult<HatchingAnimalsParams[]> =>
    useQuery(breedingDucksQueryKey(address), async () => breedingService.fetchBreedingAnimalsParams(address), {
        staleTime: Infinity,
    });
