import { useQuery, UseQueryResult } from 'react-query';

import { HatchingTurtlesParams } from '$shared/types';

import caninesIncubatorService from '$/services/api/canines-incubator';
import felinesIncubatorService from '$/services/api/felines-incubator';
import turtlesIncubatorService from '$/services/api/turtles-incubator';
import eaglesIncubatorService from '$/services/api/eagles-incubator';

const hatchingTurtlesQueryKey = (address: addressId): string[] => ['hatching-turtles', address];

export const useHatchingTurtles = (address: addressId): UseQueryResult<HatchingTurtlesParams[]> =>
    useQuery(hatchingTurtlesQueryKey(address), async () => turtlesIncubatorService.fetchHatchingAnimalParams(address), {
        cacheTime: 0,
    });

export const hatchingCaninesQueryKey = (address: addressId): string[] => ['hatching-canines', address];

export const useHatchingCanines = (address: addressId): UseQueryResult<[]> =>
    useQuery(hatchingCaninesQueryKey(address), async () => caninesIncubatorService.fetchHatchingAnimalParams(address), {
        cacheTime: 0,
    });

export const hatchingFelinesQueryKey = (address: addressId): string[] => ['hatching-felines', address];

export const useHatchingFelines = (address: addressId): UseQueryResult<[]> =>
    useQuery(hatchingFelinesQueryKey(address), async () => felinesIncubatorService.fetchHatchingAnimalParams(address), {
        cacheTime: 0,
    });

export const hatchingEaglesQueryKey = (address: addressId): string[] => ['hatching-eagles', address];

export const useHatchingEagles = (address: addressId): UseQueryResult<[]> =>
    useQuery(hatchingFelinesQueryKey(address), async () => eaglesIncubatorService.fetchHatchingAnimalParams(address), {
        cacheTime: 0,
    });
