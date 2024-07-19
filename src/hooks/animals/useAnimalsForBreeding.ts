import { useQuery, type UseQueryResult } from 'react-query';

import type { ITurtlesDetails } from '$shared/types';
import { ONE_MINUTE } from '$shared/constants';
import { IAnimalsDetails } from '$shared/types/animals';

import turtlesService from '$/services/api/turtles';
import caninesService from '$/services/api/canines/instance';
import felinesService from '$/services/api/felines/instance';

export const turtlesForBreedingQueryKey = (userAddress: addressId): string[] => ['turtles-for-breeding', userAddress];

export const useTurtlesForBreeding = (userAddress: addressId): UseQueryResult<ITurtlesDetails[]> =>
    useQuery(
        turtlesForBreedingQueryKey(userAddress),
        async () => {
            const turtles = await turtlesService.getReadyAnimals(userAddress, {
                getOnSale: true,
                getCanBreedStatus: true,
                getFarmingRewards: true,
                getAchievements: false,
            });

            return turtles.filter(
                (turtle) =>
                    !turtle.onSale &&
                    !turtle.onFarming &&
                    turtle.canBreed &&
                    !turtlesService.isLastGeneration(turtle.name),
            );
        },
        { staleTime: ONE_MINUTE },
    );
export const caninesForBreedingQueryKey = (userAddress: addressId): string[] => ['canines-for-breeding', userAddress];

export const useCaninesForBreeding = (userAddress: addressId): UseQueryResult<IAnimalsDetails[]> =>
    useQuery(
        caninesForBreedingQueryKey(userAddress),
        async () => {
            const canines = await turtlesService.getReadyAnimals(userAddress, {
                getOnSale: true,
                getCanBreedStatus: true,
                getFarmingRewards: true,
                getAchievements: false,
            });

            return canines.filter(
                (canine) =>
                    !canine.onSale &&
                    !canine.onFarming &&
                    canine.canBreed &&
                    !caninesService.isLastGeneration(canine.name),
            );
        },
        { staleTime: ONE_MINUTE },
    );
export const felinesForBreedingQueryKey = (userAddress: addressId): string[] => ['felines-for-breeding', userAddress];

export const useFelinesForBreeding = (userAddress: addressId): UseQueryResult<IAnimalsDetails[]> =>
    useQuery(
        felinesForBreedingQueryKey(userAddress),
        async () => {
            const felines = await turtlesService.getReadyAnimals(userAddress, {
                getOnSale: true,
                getCanBreedStatus: true,
                getFarmingRewards: true,
                getAchievements: false,
            });

            return felines.filter(
                (feline) =>
                    !feline.onSale &&
                    !feline.onFarming &&
                    feline.canBreed &&
                    !felinesService.isLastGeneration(feline.name),
            );
        },
        { staleTime: ONE_MINUTE },
    );
