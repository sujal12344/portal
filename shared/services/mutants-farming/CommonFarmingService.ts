import { getAddress } from '$shared/domain/constants';

import { getEnv } from '$shared/utils';
import { Claimed, FarmingPower, LastCheckInterest } from './data-types';

import { EnrichedMutant, Mutant } from '$shared/types/cache-api';
import { IMutantDetailsV2, MutantFetchFarmingPowerProp } from '$shared/types/mutants';
import {
    calculateFPWithMtntGenes,
    calculateFarmPowerMutants,
    uniqueGenesFromMutants,
} from '$shared/utils/calculateFarmPower';
import AbstractDataFetcher from '../AbstractDataFetcher';
import { FarmingGlobalsV2 } from '../animals-farming/data-types';
import { ASSET } from '$shared/constants';

const MUTANTS_FARMING_DAPP = getAddress('MUTANTS_FARMING_DAPP');

abstract class CommonMutantsFarmingService extends AbstractDataFetcher {
    protected DAPP_ADDRESS = MUTANTS_FARMING_DAPP;
    abstract FARMING_CALCULATION_VALUE: number;

    isRevenueType = (object, revenueType) => {
        const revenueKey = object.key.split('_');
        const total = revenueKey.length;

        return revenueKey[total - 1] === revenueType;
    };

    getRevenueType = (listRevenue, type) => {
        const result = listRevenue.find((item) => this.isRevenueType(item, type));
        return result.value;
    };

    getGlobalType = (listRevenue, type) => {
        const result = listRevenue.filter((item) => this.isRevenueType(item, type));

        const combinedResult = result.reduce(
            (acc, item) => {
                const key = item.key.split('_')[0];
                if (key === 'total') {
                    acc.total_staked = item.value;
                } else if (key === 'global') {
                    acc.global_lastCheck_interest = item.value;
                }
                return acc;
            },
            { total_staked: 0, global_lastCheck_interest: 0 },
        );

        return combinedResult;
    };

    addFarmingProductionOne = async <T extends { rarity: number; assetId: string; name: string }>(
        animal: IMutantDetailsV2,
    ): Promise<IMutantDetailsV2> => {
        const fetchGlobalData = await this.fetchGlobalData();
        const data = await this.fetchFarmingPower(
            animal.assetId,
            animal.owner,
            animal.name,
            animal.basePower,
            animal.farmingPower,
            fetchGlobalData,
        );

        if (!animal.farmingPower) {
            const woredItemsBoost = animal.connections?.reduce((acc, item) => acc + item.boostValue, 0) || 0;
            const estimatedFarmingPower = Math.floor(
                Math.floor(
                    ((animal.basePower ?? (data.estimatedBasePower as number)) / 100) * Math.floor(animal.rarity),
                ) *
                    (1 + woredItemsBoost / 100),
            );
            return {
                ...animal,
                farmingParams: {
                    estimatedFarmingPower,
                    ...data,
                },
            };
        } else {
            return {
                ...animal,
                farmingParams: {
                    ...data,
                },
            };
        }
    };

    addFarmingProduction = async <T extends { rarity: number; assetId: string; name: string }>(
        mutants: Mutant[],
    ): Promise<EnrichedMutant[]> => {
        const globalData = await this.fetchGlobalData();
        const MutantWithProduction = mutants.map(async (mutant) => {
            const data = await this.fetchFarmingPower(
                mutant.assetId,
                mutant.owner,
                mutant.name,
                mutant.basePower,
                mutant.farmingPower,
                globalData,
            );

            if (!mutant.farmingPower) {
                const woredItemsBoost = mutant.connections?.reduce((acc, item) => acc + item.boostValue, 0) || 0;
                const estimatedFarmingPower = Math.floor(
                    Math.floor(((data.estimatedBasePower as number) / 100) * Math.floor(mutant.rarity)) *
                        (1 + woredItemsBoost / 100),
                );
                return {
                    ...mutant,
                    farmingParams: {
                        estimatedFarmingPower,
                        ...data,
                    },
                };
            } else {
                return {
                    ...mutant,
                    farmingParams: {
                        ...data,
                    },
                };
            }
        });
        return Promise.all(MutantWithProduction);
    };

    //TODO: Implement this method
    //addFarmingProductionAlternate = async <T extends { rarity: number; assetId: string; name: string }>(
    //    mutant: Mutant[],
    //): Promise<Array<EnrichedMutant[]>> => {};

    fetchGlobalData = async (): Promise<FarmingGlobalsV2[]> => {
        const farmingKeys = 'total_staked_[A-Z]+|global_lastCheck_interest_.*';

        const farmingPowerData: FarmingGlobalsV2[] = await this.fetchDataMatch<FarmingGlobalsV2>(farmingKeys);
        return farmingPowerData;
    };

    fetchFarmingPower = async (
        animalId: string,
        owner: string,
        name: string,
        basePower: number | undefined,
        farmingPower: number | undefined,
        farmingPowerData: FarmingGlobalsV2[],
    ): Promise<MutantFetchFarmingPowerProp> => {
        const assetsFarmed = [...Object.keys(ASSET[getEnv().toUpperCase()]), 'VEGG', 'FEED'];

        let estimatedBasePower: number | undefined;
        const result: { [key: string]: any } = {};

        for (const category of assetsFarmed) {
            const global = farmingPowerData.find((entry) => entry.key === `total_staked_${category}`)?.value;
            const globalInterest = farmingPowerData.find(
                (entry) => entry.key === `global_lastCheck_interest_${category}`,
            )?.value;
            if (farmingPower && owner) {
                const assetInfo = await this.fetchDataByKeys<LastCheckInterest | FarmingPower | Claimed>([
                    `address_${owner}_asset_${animalId}_lastCheckInterest_${category}`,
                    `${owner}_asset_${animalId}_claimed_${category}`,
                ]);

                const assetInterest = assetInfo.find(
                    (entry) => entry.key === `address_${owner}_asset_${animalId}_lastCheckInterest_${category}`,
                )?.value;

                const claimed = assetInfo.find(
                    (entry) => entry.key === `${owner}_asset_${animalId}_claimed_${category}`,
                )?.value;

                if (assetInterest === undefined || claimed === undefined) continue;

                const toClaim = this.calculateToClaim({
                    currentInterest: globalInterest ?? 0,
                    assetLastCheckInterest: assetInterest,
                    farmingPower: farmingPower,
                });

                result[category] = {
                    globalFarmingPower: global || 0,
                    toClaim: toClaim || 0,
                    globalInterest: globalInterest || 0,
                    assetInterest: assetInterest,
                    claimed: claimed,
                };
            } else {
                const height = await this.helperService.getBlockchainHeight();
                estimatedBasePower =
                    basePower || calculateFPWithMtntGenes(height, name, this.FARMING_CALCULATION_VALUE);

                result[category] = {
                    globalFarmingPower: global || 0,
                    toClaim: 0,
                    globalInterest: globalInterest || 0,
                    assetInterest: 0,
                    exactFp: 0,
                    claimed: 0,
                };
            }
        }

        if (farmingPower) {
            return {
                stakedBefore: !!basePower,
                ...result,
            };
        } else {
            return {
                estimatedBasePower: estimatedBasePower!,
                stakedBefore: !!basePower,
                ...result,
            };
        }
    };

    calculateToClaim = ({
        currentInterest,
        assetLastCheckInterest,
        farmingPower,
    }: {
        currentInterest: number;
        assetLastCheckInterest?: number;
        farmingPower?: number;
    }) => {
        const result = ((currentInterest - (assetLastCheckInterest ?? 0)) * (farmingPower ?? 0)) / 1e8;
        return result;
    };

    getEmptyMutariums = async (
        address: addressId,
    ): Promise<{ A?: number; B?: number; C?: number; D?: number; G?: number }> => {
        const emptyMutariums = await this.fetchDataMatch(`address_${address}_mutariumAvailable_.*?`);
        const result = {};
        const possibleColors = ['A', 'B', 'C', 'D', 'G'];
        emptyMutariums.forEach((kv) => {
            const keyParts = kv.key.split('_');
            const color = keyParts[keyParts.length - 1].toUpperCase();
            if (possibleColors.indexOf(color) !== -1) {
                result[color] = kv.value;
            }
        });
        return result;
    };

    getTwoUniqueChars = (input: string): [string?, string?] => {
        const [a, b] = [...new Set([0, 2, 4, 6, 8, 10, 12, 14, 16].map((i) => input.split('-')[1][i]))]
            .filter(Boolean)
            .sort();
        return [a, b];
    };

    addMutantsFarmPower = async (name) => {
        //TOOD: cleanup this method. I believe we can just take the chars at uneven position and create a set from it.
        const height = await this.helperService.getBlockchainHeight();
        const parents = this.getTwoUniqueChars(name);
        const turtleAndDuckGenes = this.helperService.getGenotypeMutant(name, parents[0], parents[1]);
        const countOfUniqueGenes = uniqueGenesFromMutants(turtleAndDuckGenes[0], turtleAndDuckGenes[1]);
        return calculateFarmPowerMutants(height, countOfUniqueGenes, this.FARMING_CALCULATION_VALUE);
    };
}

export default CommonMutantsFarmingService;
