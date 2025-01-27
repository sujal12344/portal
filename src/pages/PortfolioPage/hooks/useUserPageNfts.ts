import { QueryClient, useQuery, UseQueryResult } from 'react-query';

import { ONE_HOUR } from '$shared/constants';
import { IDuckDetailsLocked } from '$shared/types/ducks';
import { AllAnimalProps, AnimalType } from '$shared/types/animals';

import ducksService from '$/services/api/ducks';
import turtlesService from '$/services/api/turtles';
import caninesService from '$/services/api/canines';
import felinesService from '$/services/api/felines';
import mutantsService from '$/services/api/mutants';
import babyDuckService from '$/services/api/baby-duck';
import { PortfolioTabs, PortfolioType } from '$/pages/PortfolioPage/utils/types';
import rebirthService from '$/services/api/rebirth';
import rebirthTurtleService from '$/services/api/rebirth-turtle';
import rebirthCanineService from '$/services/api/rebirth-canine';
import rebirthFelineService from '$/services/api/rebirth-feline';
import shakeItService from '$/services/api/shakeIt';
import artefactService from '$/services/api/artefact';
import duckHuntService from '$/services/api/duck-hunt';
import warsService from '$/services/api/wars';
import peteService from '$/services/api/pete';
import farmingService from '$/services/api/farming';
import turtlesFarmingService from '$/services/api/turtles-farming';
import veggFarmingService from '$/services/api/vegg-farming';
import caninesFarmingService from '$/services/api/canines-farming/instance';
import felinesFarmingService from '$/services/api/felines-farming/instance';
import mutantsFarmingService from '$/services/api/mutants-farming';

export const nftsUserPageQueryKey = (
    nftType: PortfolioType | 'ALL-CLASSES',
    userAddress: addressId,
    claimedNftsId = '',
): string[] => ['user-page', nftType, userAddress, claimedNftsId];

const useUserPageNfts = (
    nftType: PortfolioType | 'ALL-CLASSES',
    userAddress: string,
    queryClient: QueryClient,
    options: {
        claimedNftsId?: string;
        claimedPreviousIds?: string;
    },
    unlocked = false,
): UseQueryResult<unknown[]> => {
    const { claimedNftsId = '', claimedPreviousIds = '' } = options || {};
    const fetchNfts = () => {
        switch (nftType) {
            case AnimalType.DUCKS:
                return ducksService.fetchUserPageDucksV2(userAddress, !!options?.claimedNftsId, unlocked);
            case AnimalType.TURTLES:
                return turtlesService.fetchUserPageTurtleV2(userAddress, !!options?.claimedNftsId, unlocked);
            case AnimalType.CANINES:
                return caninesService.fetchUserPageCanineV2(userAddress, !!options?.claimedNftsId, unlocked);
            case AnimalType.FELINES:
                return felinesService.fetchUserPageFelinesV2(userAddress, !!options?.claimedNftsId, unlocked);
            case AnimalType.MUTANTS:
                return mutantsService.fetchUserPageMutantsV2(userAddress, !!options?.claimedNftsId, unlocked);
            case PortfolioTabs.DUCKLING:
                return babyDuckService.fetchBabyDucksForAddress(userAddress);
            case PortfolioTabs.REBIRTH:
                return Promise.all([
                    rebirthService.getRebirths(userAddress).then((rebirths) =>
                        rebirths
                            .filter(({ status }) => status === 'open')
                            .map((rebirth) => ({
                                ...rebirth,
                                animalType: AnimalType.DUCKS,
                            })),
                    ),
                    rebirthTurtleService.getRebirths(userAddress).then((rebirths) =>
                        rebirths
                            .filter(({ status }) => status === 'open')
                            .map((rebirth) => ({
                                ...rebirth,
                                animalType: AnimalType.TURTLES,
                            })),
                    ),
                    rebirthCanineService.getRebirths(userAddress).then((rebirths) =>
                        rebirths
                            .filter(({ status }) => status === 'open')
                            .map((rebirth) => ({
                                ...rebirth,
                                animalType: AnimalType.CANINES,
                            })),
                    ),
                    rebirthFelineService.getRebirths(userAddress).then((rebirths) =>
                        rebirths
                            .filter(({ status }) => status === 'open')
                            .map((rebirth) => ({
                                ...rebirth,
                                animalType: AnimalType.FELINES,
                            })),
                    ),
                ]).then((data) => data.flat());
            case PortfolioTabs.SHAKEIT:
                return shakeItService
                    .getShakes(userAddress)
                    .then((data) => data.filter((shakeIt) => shakeIt.status === 'open' && shakeIt.assetId));
            case PortfolioTabs.ITEM:
                return Promise.all([
                    artefactService.fetchUserArtefacts(userAddress),
                    duckHuntService.fetchAvailableItemsNumber(userAddress),
                    warsService.getFreeMantles(userAddress),
                    peteService.getAllPete(userAddress),
                    farmingService.getEmptyPerches(userAddress),
                    turtlesFarmingService.getEmptySands(userAddress),
                    veggFarmingService.getEmptyPerches(userAddress),
                    mutantsFarmingService.getEmptyMutariums(userAddress),
                    caninesFarmingService.getEmptyFarmingItem(userAddress),
                    felinesFarmingService.getEmptyFarmingItem(userAddress),
                ]).then((results) => {
                    return {
                        arGlasses: results[1],
                        mantles: results[2],
                        perches: results[4],
                        sands: results[5],
                        vPerches: results[6],
                        mutariums: results[7],
                        dockings: results[8],
                        battlegrounds: results[9],
                        artefacts: results[0],
                        petes: results[3],
                    };
                });
            case 'ALL-CLASSES':
                return Promise.all<Promise<AllAnimalProps[]>>([
                    ducksService.fetchUserPageDucksV2(userAddress, !!options?.claimedNftsId, unlocked),
                    turtlesService.fetchUserPageTurtleV2(userAddress, !!options?.claimedNftsId, unlocked),
                    caninesService.fetchUserPageCanineV2(userAddress, !!options?.claimedNftsId, unlocked),
                    felinesService.fetchUserPageFelinesV2(userAddress, !!options?.claimedNftsId, unlocked),
                    mutantsService.fetchUserPageMutantsV2(userAddress, !!options?.claimedNftsId, unlocked),
                ]).then((results) => results.flat());
        }
    };

    return useQuery(nftsUserPageQueryKey(nftType, userAddress, options?.claimedNftsId), fetchNfts, {
        staleTime: ONE_HOUR,
        keepPreviousData: !(claimedNftsId !== claimedPreviousIds && claimedNftsId && claimedPreviousIds),
        placeholderData: () => {
            const queryData = queryClient.getQueryData(
                nftsUserPageQueryKey(nftType, userAddress, options?.claimedPreviousIds),
            );
            return queryData;
        },
    });
};

export default useUserPageNfts;
