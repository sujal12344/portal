import { useQuery } from '@tanstack/react-query';

import caninesIncubatorService from '$/services/api/canines-incubator';
import felinesIncubatorService from '$/services/api/felines-incubator';
import turtlesIncubatorService from '$/services/api/turtles-incubator';
import eaglesIncubatorService from '$/services/api/eagles-incubator';
import bullsIncubatorService from '$/services/api/bulls-incubator';

const hatchingTurtlesQueryKey = (address: addressId): string[] => ['hatching-turtles', address];

export const useHatchingTurtles = (address: addressId) =>
    useQuery({
        queryKey: hatchingTurtlesQueryKey(address),
        queryFn: async () => turtlesIncubatorService.fetchHatchingAnimalParams(address),
        gcTime: 0,
    });

export const hatchingCaninesQueryKey = (address: addressId): string[] => ['hatching-canines', address];

export const useHatchingCanines = (address: addressId) =>
    useQuery({
        queryKey: hatchingCaninesQueryKey(address),
        queryFn: async () => caninesIncubatorService.fetchHatchingAnimalParams(address),
        gcTime: 0,
    });

export const hatchingFelinesQueryKey = (address: addressId): string[] => ['hatching-felines', address];

export const useHatchingFelines = (address: addressId) =>
    useQuery({
        queryKey: hatchingFelinesQueryKey(address),
        queryFn: async () => felinesIncubatorService.fetchHatchingAnimalParams(address),
        gcTime: 0,
    });

export const hatchingEaglesQueryKey = (address: addressId): string[] => ['hatching-eagles', address];

export const useHatchingEagles = (address: addressId) =>
    useQuery({
        queryKey: hatchingEaglesQueryKey(address),
        queryFn: async () => eaglesIncubatorService.fetchHatchingAnimalParams(address),
        gcTime: 0,
    });

export const hatchingBullsQueryKey = (address: addressId): string[] => ['hatching-bulls', address];

export const useHatchingBulls = (address: addressId) =>
    useQuery({
        queryKey: hatchingBullsQueryKey(address),
        queryFn: async () => bullsIncubatorService.fetchHatchingAnimalParams(address),
        gcTime: 0,
    });
