import type { WithRarityParams } from '../../types';
import type CommonHelperService from '../helper/CommonHelperService';
import type CommonBreedingService from '../breeding';
import type CommonTurtlesBreedingService from '../turtles-breeding';
import type CommonIncubatorService from '../incubator';
import type CommonTurtlesIncubatorService from '../turtles-incubator';
import type CommonTurtlesFarmingService from '../turtles-farming';

import { isFakeDuck, isJackpot } from '../../domain/ducks';
import { getKeyPart } from '../../domain/contract-data';
import { withCache } from '../../utils';
import CommonLegacyFarmingService from '../legacyFarming';
import CommonFarmingService from '../farming/CommonFarmingService';
import { Duck, EnrichedDuck } from '$shared/types/cache-api';

type GenotypeAmounts = {
    byGenotypeAndGeneration: Record<string, number>;
};

const calculateRarity = <T extends { issuer: addressId; name: string }>(amountOfDuck: number, nft: T) => {
    if (isFakeDuck(nft)) {
        return -1; // IT'S FAKE NFT!!!
    } else if (isJackpot(nft)) {
        return 100;
    }
    const rarity = (1 / Math.sqrt(amountOfDuck)) * 100;

    return Number.isNaN(rarity) ? 100 : rarity;
};

abstract class CommonProductionService {
    protected abstract helperService: CommonHelperService;
    protected abstract legacyFarmingService: CommonLegacyFarmingService;
    protected abstract farmingService: CommonFarmingService;
    protected abstract farmingTurtlesService: CommonTurtlesFarmingService;
    protected abstract breedingService: CommonBreedingService;
    protected abstract breedingTurtlesService: CommonTurtlesBreedingService;
    protected abstract incubatorService: CommonIncubatorService;
    protected abstract incubatorTurtlesService: CommonTurtlesIncubatorService;

    getGenotypeAmounts = withCache(async (): Promise<GenotypeAmounts> => {
        const [breedingGenotypeAmount, incubatorGenotypeAmount] = await Promise.all([
            this.breedingService.getGenotypeAmounts(),
            this.incubatorService.fetchGenotypeAmounts(),
        ]);

        const byGenotypeAndGeneration: Record<string, number> = {};

        [...breedingGenotypeAmount, ...incubatorGenotypeAmount].forEach(({ key, value }) => {
            const fullGenome = getKeyPart(key, 1);
            const genotypeAndGeneration = this.helperService.getGenotypePattern(fullGenome);

            if (!byGenotypeAndGeneration[genotypeAndGeneration]) {
                byGenotypeAndGeneration[genotypeAndGeneration] = 0;
            }

            byGenotypeAndGeneration[genotypeAndGeneration] += value;
        });

        return {
            byGenotypeAndGeneration,
        };
    }, 30_000);

    getTurtlesGenotypeAmounts = withCache(async (): Promise<GenotypeAmounts> => {
        const [breedingGenotypeAmount, incubatorGenotypeAmount] = await Promise.all([
            this.breedingTurtlesService.getGenotypeAmounts(),
            this.incubatorTurtlesService.fetchGenotypeAmounts(),
        ]);

        const byGenotypeAndGeneration: Record<string, number> = {};

        [...breedingGenotypeAmount, ...incubatorGenotypeAmount].forEach(({ key, value }) => {
            const fullGenome = getKeyPart(key, 1);
            const genotypeAndGeneration = this.helperService.getGenotypePattern(fullGenome);

            if (!byGenotypeAndGeneration[genotypeAndGeneration]) {
                byGenotypeAndGeneration[genotypeAndGeneration] = 0;
            }

            byGenotypeAndGeneration[genotypeAndGeneration] += value;
        });

        return {
            byGenotypeAndGeneration,
        };
    }, 30_000);

    calcEggProduction = (farmingPower: number, globalFarmingPower: number): string => {
        return (((40 * 30.4) / globalFarmingPower) * farmingPower).toFixed(4);
    };

    getEggProduction = async (farmingPower: number) => {
        const { globalStaked } = await this.farmingService.fetchFarmingGlobals();

        return this.calcEggProduction(farmingPower, globalStaked);
    };

    /*    addVEggProduction = async <T extends { oldRarity: number; assetId: string; name: string }>(
        ducks: T[],
    ): Promise<Array<T & { eggProduction: string }>> => {
        const ducksWithEggProduction = ducks.map(async (duck) => {
            //TODO CALC VEGG STATS ONLY IF ON VEGG
            //const { fp, global, stakedBefore, toClaim, globalInterest, assetInterest } = TODO

            //const eggProduction = this.calcEggProduction(fp, global);

            return {
                ...duck,
                veggFarmingParams: {
                    farmingPower: (fp / 100) * duck.oldRarity,
                    globalFarmingPower: global,
                    stakedBefore: stakedBefore,
                    toClaim,
                    globalInterest,
                    assetInterest,
                },
            };
        });
        return Promise.all(ducksWithEggProduction);
    }*/

    addEggProduction = async <T extends { oldRarity: number; assetId: string; name: string }>(
        ducks: Duck[],
    ): Promise<Array<EnrichedDuck>> => {
        const ducksWithEggProduction = ducks.map(async (duck) => {
            const { fp, global, stakedBefore, toClaim, globalInterest, assetInterest, claimed } =
                await this.farmingService.fetchFarmingPower(duck.assetId, duck.name);

            const farmingPower = Math.floor((fp / 100) * Math.floor(duck.oldRarity));
            const eggProduction = this.calcEggProduction(farmingPower, global);

            return {
                ...duck,
                eggProduction,
                farmingParams: {
                    farmingPower,
                    globalFarmingPower: global,
                    stakedBefore: stakedBefore,
                    toClaim,
                    globalInterest,
                    assetInterest,
                    claimed,
                },
            };
        });
        return Promise.all(ducksWithEggProduction);
    };

    addTurtleRarity = async <T extends { issuer: addressId; name: string }>(
        nfts: T[],
    ): Promise<Array<T & WithRarityParams>> => {
        const [{ byGenotypeAndGeneration }, { globalFarmingPower }] = await Promise.all([
            this.getTurtlesGenotypeAmounts(),
            this.farmingTurtlesService.fetchFarmingGlobals(),
        ]);

        const mappedPromises = nfts.map(async (nft) => {
            const genotypeTemplate = this.helperService.getGenotypePattern(nft.name);
            const ducksWithSameGenes = byGenotypeAndGeneration[genotypeTemplate];
            const rarity = this.getTurtleFarmPower(nft.name);
            const eggProduction = '0';

            return {
                ...nft,
                ducksWithSameGenes,
                rarity,
                globalFarmingPower,
                eggProduction,
            };
        });

        const mappedNfts = await Promise.all(mappedPromises);
        return mappedNfts;
    };
    getTurtleFarmPower = (name: string) => {
        const gene = name.startsWith('TRTL-') ? name.split('-')[1] : name;
        const generation = name.startsWith('TRTL-') ? name.split('-')[0] : name;
        if (generation === 'J') {
            return 2700;
        } else {
            const geneArray: string[] = [];

            for (let i = 0; i < gene.length; i++) {
                if (!geneArray.includes(gene[i])) {
                    geneArray.push(gene[i]);
                }
            }
            const farmPower = Math.pow(1.5, geneArray.length) * 100;
            return Math.floor(farmPower);
        }
    };

    addRarity = async <T extends { issuer: addressId; name: string; assetId: string }>(
        nfts: T[],
        { newDucks }: { newDucks: boolean } = { newDucks: false },
    ): Promise<Array<T & WithRarityParams>> => {
        const [{ byGenotypeAndGeneration }, { globalStaked }] = await Promise.all([
            this.getGenotypeAmounts(),
            this.farmingService.fetchFarmingGlobals(),
        ]);
        const result = nfts.map(async (nft) => {
            if (!nft?.assetId) {
                console.log('NFT', nft);
            }
            const genotypeTemplate = this.helperService.getGenotypePattern(nft.name);
            const ducksWithSameGenes = byGenotypeAndGeneration[genotypeTemplate];
            const rarity = calculateRarity(newDucks ? ducksWithSameGenes + 1 : ducksWithSameGenes, nft);
            const {
                fp,
                global,
                stakedBefore: stakedBefore,
                toClaim,
                globalInterest,
                assetInterest,
                claimed,
            } = await this.farmingService.fetchFarmingPower(nft.assetId, nft.name);
            const editedFp = Math.floor((fp / 100) * Math.floor(rarity));
            const eggProduction = this.calcEggProduction(editedFp, global);
            return {
                ...nft,
                ducksWithSameGenes,
                rarity,
                farmingParams: {
                    farmingPower: editedFp,
                    globalFarmingPower: global,
                    stakedBefore: stakedBefore,
                    toClaim,
                    globalInterest,
                    assetInterest,
                    claimed,
                },
                eggProduction,
            };
        });
        return await Promise.all(result);
    };

    addRarityClean = async <T extends { issuer: addressId; name: string; assetId: string }>(
        nfts: T[],
        { newDucks }: { newDucks: boolean } = { newDucks: false },
    ): Promise<Array<T & { rarity: number }>> => {
        const [{ byGenotypeAndGeneration }] = await Promise.all([this.getGenotypeAmounts()]);
        const result = nfts.map(async (nft) => {
            const genotypeTemplate = this.helperService.getGenotypePattern(nft.name);
            const ducksWithSameGenes = byGenotypeAndGeneration[genotypeTemplate];
            const rarity = calculateRarity(newDucks ? ducksWithSameGenes + 1 : ducksWithSameGenes, nft);
            return {
                ...nft,
                ducksWithSameGenes,
                rarity,
            };
        });
        return await Promise.all(result);
    };
}

export default CommonProductionService;
