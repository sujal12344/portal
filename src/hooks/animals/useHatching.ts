import { useQuery, UseQueryResult } from 'react-query';

import { HatchingTurtlesParams } from '$shared/types';

import caninesIncubatorService from '$/services/api/canines-incubator';
import felinesIncubatorService from '$/services/api/felines-incubator';
import turtlesIncubatorService from '$/services/api/turtles-incubator';

export const hatchingTurtlesQueryKey = (address: addressId): string[] => ['hatching-turtles', address];

export const useHatchingTurtles = (address: addressId): UseQueryResult<HatchingTurtlesParams[]> =>
    useQuery(hatchingTurtlesQueryKey(address), () => turtlesIncubatorService.fetchHatchingAnimalParams(address), {
        cacheTime: 0,
    });

export const hatchingCaninesQueryKey = (address: addressId): string[] => ['hatching-canines', address];

export const useHatchingCanines = (address: addressId): UseQueryResult<[]> =>
    useQuery(hatchingTurtlesQueryKey(address), () => caninesIncubatorService.fetchHatchingAnimalParams(address), {
        cacheTime: 0,
    });

export const hatchingFelinesQueryKey = (address: addressId): string[] => ['hatching-felines', address];

export const useHatchingFelines = (address: addressId): UseQueryResult<[]> =>
    useQuery(hatchingTurtlesQueryKey(address), () => felinesIncubatorService.fetchHatchingAnimalParams(address), {
        cacheTime: 0,
    });
