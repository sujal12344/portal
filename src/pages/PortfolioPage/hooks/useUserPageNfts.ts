import { useQuery, useQueryClient, UseQueryResult } from 'react-query';

import { ONE_HOUR } from '$shared/constants';
import { AllAnimalProps, AnimalType, UserPageAnimalsParamsProps } from '$shared/types/animals';

import ducksService from '$/services/api/ducks';
import turtlesService from '$/services/api/turtles';
import caninesService from '$/services/api/canines';
import felinesService from '$/services/api/felines';
import mutantsService from '$/services/api/mutants';
import babyDuckService from '$/services/api/baby-duck';
import { PortfolioTabs, PortfolioType, UseUserPageNftsReturn } from '$/pages/PortfolioPage/utils/types';
import rebirthService from '$/services/api/rebirth';
import rebirthTurtleService from '$/services/api/rebirth-turtle';
import rebirthCanineService from '$/services/api/rebirth-canine';
import rebirthFelineService from '$/services/api/rebirth-feline';
import shakeItService from '$/services/api/shakeIt';
import artefactService from '$/services/api/artefact';
import duckHuntService from '$/services/api/duck-hunt';
import warsService from '$/services/api/mantle';
import peteService from '$/services/api/pete';
import farmingService from '$/services/api/farming';
import turtlesFarmingService from '$/services/api/turtles-farming';
import veggFarmingService from '$/services/api/vegg-farming';
import caninesFarmingService from '$/services/api/canines-farming/instance';
import felinesFarmingService from '$/services/api/felines-farming/instance';
import mutantsFarmingService from '$/services/api/mutants-farming';
import eaglesService from '$/services/api/eagles';
import eaglesFarmingService from '$/services/api/eagles-farming/instance';
import rebirthEagleService from '$/services/api/rebirth-eagle';

export const nftsUserPageQueryKey = (
    nftType: PortfolioType | AnimalType[] | 'ALL-CLASSES',
    userAddress: addressId,
    claimedNftsId = '',
): string[] => {
    const normalizedType = Array.isArray(nftType) ? nftType.slice().sort().join('-') : nftType;
    return ['nfts-user-page', normalizedType, userAddress, claimedNftsId || ''];
};

function useUserPageNfts<
    T extends PortfolioType | AnimalType[] | 'ALL-CLASSES' | PortfolioTabs.ITEM,
    H extends boolean = false,
>(
    nftType: T,
    userAddress: string,
    options: {
        claimedNftsId?: string;
        claimedPreviousIds?: string;
        ducksWithHuntData?: H;
    },
    params?: UserPageAnimalsParamsProps<H>,
): UseQueryResult<UseUserPageNftsReturn<T, H>> {
    const queryClient = useQueryClient();
    const { claimedNftsId = '', claimedPreviousIds = '', ducksWithHuntData } = options || {};
    const fetchNftsByType = async (type: PortfolioType | 'ALL-CLASSES') => {
        switch (type) {
            case AnimalType.DUCKS:
                return ducksService.fetchUserPageDucksV2(userAddress, { ...params, huntDetails: ducksWithHuntData });
            case AnimalType.TURTLES:
                return turtlesService.fetchUserPageTurtleV2(userAddress, params);
            case AnimalType.CANINES:
                return caninesService.fetchUserPageCanineV2(userAddress, params);
            case AnimalType.FELINES:
                return felinesService.fetchUserPageFelinesV2(userAddress, params);
            case AnimalType.MUTANTS:
                return mutantsService.fetchUserPageMutantsV2(userAddress, params);
            case AnimalType.EAGLES:
                return eaglesService.fetchUserPageEagleV2(userAddress, params);
            case PortfolioTabs.DUCKLING:
                return babyDuckService.fetchBabyDucksForAddress(userAddress);
            case PortfolioTabs.REBIRTH:
                const rebirthServices = [
                    { service: rebirthService, animalType: AnimalType.DUCKS },
                    { service: rebirthTurtleService, animalType: AnimalType.TURTLES },
                    { service: rebirthCanineService, animalType: AnimalType.CANINES },
                    { service: rebirthFelineService, animalType: AnimalType.FELINES },
                    { service: rebirthEagleService, animalType: AnimalType.EAGLES },
                ];

                return Promise.all(
                    rebirthServices.map(async ({ service, animalType }) =>
                        service.getRebirths(userAddress).then((rebirths) =>
                            rebirths
                                .filter(({ status }) => status === 'open')
                                .map((rebirth) => ({
                                    ...rebirth,
                                    animalType,
                                })),
                        ),
                    ),
                ).then((data) => data.flat());
            case PortfolioTabs.SHAKEIT:
                return shakeItService
                    .getShakes(userAddress)
                    .then((data) => data.filter((shakeIt) => shakeIt.status === 'open' && shakeIt.assetId));
            case PortfolioTabs.ITEM:
                return Promise.all([
                    artefactService.fetchUserArtefacts(userAddress),
                    duckHuntService.fetchAvailableItemsNumber(userAddress),
                    warsService.fetchFreeMantlesV2(userAddress),
                    peteService.getAllPete(userAddress),
                    farmingService.getEmptyPerches(userAddress),
                    turtlesFarmingService.getEmptyFarmingItem(userAddress),
                    veggFarmingService.getEmptyPerches(userAddress),
                    mutantsFarmingService.getEmptyMutariums(userAddress),
                    caninesFarmingService.getEmptyFarmingItem(userAddress),
                    felinesFarmingService.getEmptyFarmingItem(userAddress),
                    eaglesFarmingService.getEmptyFarmingItem(userAddress),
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
                        garages: results[10],
                        artefacts: results[0],
                        petes: results[3],
                    };
                });
            case 'ALL-CLASSES':
                return Promise.all<Promise<AllAnimalProps[]>>([
                    ducksService.fetchUserPageDucksV2(userAddress, params),
                    turtlesService.fetchUserPageTurtleV2(userAddress, params),
                    caninesService.fetchUserPageCanineV2(userAddress, params),
                    felinesService.fetchUserPageFelinesV2(userAddress, params),
                    mutantsService.fetchUserPageMutantsV2(userAddress, params),
                    eaglesService.fetchUserPageEagleV2(userAddress, params),
                ]).then((results) => results.flat());
        }
    };

    const fetchNfts = async () => {
        if (Array.isArray(nftType)) {
            const allResults = await Promise.all(nftType.map(async (type) => fetchNftsByType(type)));
            return allResults.flat();
        } else {
            return fetchNftsByType(nftType);
        }
    };

    return useQuery(nftsUserPageQueryKey(nftType, userAddress, options?.claimedNftsId), fetchNfts, {
        staleTime: ONE_HOUR,
        keepPreviousData: !(claimedNftsId !== claimedPreviousIds && claimedNftsId),
        placeholderData: () => {
            const queryData = queryClient.getQueryData(
                nftsUserPageQueryKey(nftType, userAddress, options?.claimedPreviousIds),
            );
            return queryData;
        },
    });
}

export default useUserPageNfts;
