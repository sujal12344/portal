import type { WithRarityParams } from '../../types';
import type CommonHelperService from '../helper/CommonHelperService';
import type CommonBreedingService from '../breeding';
import type CommonTurtlesBreedingService from '../turtles-breeding';
import type CommonIncubatorService from '../incubator';
import type CommonTurtlesIncubatorService from '../turtles-incubator';
import type CommonTurtlesFarmingService from '../turtles-farming';
import type CommonFarmingService from '../farming';
import { REWARD_PER_BLOCK, SCALE } from '../../constants';
import { isFakeDuck, isJackpot } from '../../domain/ducks';
import { getKeyPart } from '../../domain/contract-data';
import { withCache } from '../../utils';
import { WithFarmPowerParams } from '$shared/types/turtles';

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

    calcEggProduction = (rarity: number, totalFarmingPower: integer): string => {
        return (((rarity * (REWARD_PER_BLOCK / SCALE)) / totalFarmingPower) * 1441 * 30).toFixed(4);
    };

    getEggProduction = async (rarity: number) => {
        const { globalFarmingPower } = await this.farmingService.fetchFarmingGlobals();

        return this.calcEggProduction(rarity, globalFarmingPower);
    };

    addEggProduction = async <T extends { oldRarity: number }>(
        ducks: T[],
    ): Promise<Array<T & { eggProduction: string }>> => {
        const { globalFarmingPower } = await this.farmingService.fetchFarmingGlobals();

        return ducks.map((duck) => ({
            ...duck,
            eggProduction: this.calcEggProduction(duck.oldRarity, globalFarmingPower),
        }));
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
        console.log(generation);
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
    addRarity = async <T extends { issuer: addressId; name: string }>(
        nfts: T[],
        { newDucks }: { newDucks: boolean } = { newDucks: false },
    ): Promise<Array<T & WithRarityParams>> => {
        const [{ byGenotypeAndGeneration }, { globalFarmingPower }] = await Promise.all([
            this.getGenotypeAmounts(),
            this.farmingService.fetchFarmingGlobals(),
        ]);

        return nfts.map((nft) => {
            const genotypeTemplate = this.helperService.getGenotypePattern(nft.name);
            const ducksWithSameGenes = byGenotypeAndGeneration[genotypeTemplate];
            const rarity = calculateRarity(newDucks ? ducksWithSameGenes + 1 : ducksWithSameGenes, nft);
            const eggProduction = this.calcEggProduction(rarity, globalFarmingPower);

            return {
                ...nft,
                ducksWithSameGenes,
                rarity,
                globalFarmingPower,
                eggProduction,
            };
        });
    };
}

export default CommonProductionService;
