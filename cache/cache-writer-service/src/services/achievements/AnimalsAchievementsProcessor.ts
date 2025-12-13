import axios from 'axios';
import { configService } from '../../../../cache-common/ConfigService';
import { getGenesisGene, haveSimilarGenes, isGenesis, isJackpot } from '../../domain/ducks';
import { findDataEntryByKey } from '../../domain/filters';
import type { AchievementsPermissions, AnimalsRepository, LocalCacheAnimal, ParsedStateUpdate } from '../../types';
import AchievementsLocalCache from './AchievementsLocalCache';
import AchievementsUpdater from './AchievementsUpdater';
import { findEasterDate } from './utils';

const EGG_ASSET_ID = configService.getValue('EGG_ASSET_ID');
const NODE_URL = configService.getValue('SYNC_NODE_URL');
const AUCTION_DAPP_ADDRESS = configService.getValue('AUCTION_DAPP_ADDRESS');

const stValentineInterval = [new Date('2022-02-14T00:00:00Z'), new Date('2022-02-14T23:59:00Z')];
// const halloweenInterval = [new Date('2024-10-31T00:00:00Z'), new Date('2024-10-31T23:59:00Z')];
const spiceIntegrationTime = new Date('2022-10-12T10:08:19.000Z');

/**
 * pioneer: One of the first 50 genesis ducks its type
 * lasttrain: One of the last 10 genesis ducks its type
 * 1000waves: Billionaire Boys Club - Was sold for more than 1000 WAVES or 100 EGG
 * total100: Anniversary duck (100th, 200th, ...): total
 * color100: Anniversary duck (100th, 200th, ...): by color
 * multigen: One of the first 5 ducks with 3-4-5-6-7-8 genes
 * destroyer: 100% duck destroyer
 * onestep: One step from Jackpot - a duck right before and after Jackpot
 * guard: DNA Guard - Didn't convey any genes to its child
 * first: The first duck ever
 * genotype1: The first GENOTYPE duck ever
 * generation1: The first GENERATION duck ever
 * xmasrage: Duck born on xmas 2021
 * grownup: Duck raised from baby duck
 * valentine: Duck born on valentine 2022
 * millesimal: Every 1000th duck (1000th, 2000th, ...)
 * hween23: Duck born on hween 2023
 * xmas23: Duck born on xmas 2023
 * xmas24: Duck born on xmas 2024
 * xmas25: Duck born on xmas 2025
 */

abstract class AnimalsAchievementsProcessor {
    protected animalsCache = new AchievementsLocalCache();
    protected animalsCountByColor = new Map<string, number>();
    protected assetsByGenotype = new Map<string, string[]>();
    protected metGenesAmount = new Map<number, number>();
    protected metGenerations = new Map<string, number>();
    protected auctions = new Map<auctionId, { assetId: animalId; currency: assetId | 'WAVES' }>();
    protected previousWasJackpot = false;
    abstract FINISHED_GENES: string[];
    abstract COLORS: string[];
    abstract repository: AnimalsRepository;
    abstract achievementsPermissison: AchievementsPermissions;

    protected getGenotype = ({ generation, genesTemplate }: { generation: string; genesTemplate: string }) =>
        `${genesTemplate}-${generation}`;

    protected getGenesCount = ({ name }: { name: string }): number => {
        const genotype = name.split('-')[1].split('');
        if (genotype.length === 16) return new Set(genotype.filter((_, index) => index % 2 === 1).join('')).size;

        return new Set(genotype).size;
    };
    protected getAssetsByGenotype = (animal: { generation: string; genesTemplate: string }): string[] => {
        const genotype = this.getGenotype(animal);

        return this.assetsByGenotype.get(genotype) ?? [];
    };

    protected sameGenotypeQuantity = (animal: { generation: string; genesTemplate: string }): number => {
        return this.getAssetsByGenotype(animal).length;
    };

    protected isFirstAnimalEver = ({ issueNumber }: LocalCacheAnimal) => {
        if (issueNumber === 1 && this.achievementsPermissison.first) {
            return 'first';
        }
    };

    protected isAnniversaryAnimal = ({ issueNumber }: LocalCacheAnimal) => {
        if (issueNumber % 100 === 0 && this.achievementsPermissison.total100) {
            return 'total100';
        }
    };

    protected isMillesimalAnimal = ({ issueNumber }: LocalCacheAnimal) => {
        if (issueNumber % 1000 === 0 && this.achievementsPermissison.millesimal) {
            return 'millesimal';
        }
    };

    protected isAnniversaryAnimalByColor = ({ color, generation }: LocalCacheAnimal): string | undefined => {
        const issueNumberByColor = (this.animalsCountByColor.get(color) ?? 0) + 1;
        this.animalsCountByColor.set(color, issueNumberByColor);

        if (!isJackpot({ generation }) && issueNumberByColor % 100 === 0 && this.achievementsPermissison.color100) {
            return 'color100';
        }
    };

    protected createdOnEaster = (animal: LocalCacheAnimal): string | undefined => {
        const startYear = 2024; // First Easter event with achievement.
        const animalIssueDate = new Date(animal.createdAt);
        const easterDate = findEasterDate(animalIssueDate.getUTCFullYear());

        const easterStartDate = new Date(easterDate);
        const easterEndDate = new Date(easterDate);
        easterEndDate.setDate(easterEndDate.getDate() + 7);

        const isDuringEaster = animalIssueDate >= easterStartDate && animalIssueDate <= easterEndDate;

        const isAfterStartYear = animalIssueDate.getUTCFullYear() >= startYear;

        if (isDuringEaster && isAfterStartYear) {
            if (this.achievementsPermissison.easter) {
                const eventYear = String(animalIssueDate.getUTCFullYear()).slice(-2);
                return `easter${eventYear}`;
            }
        }
    };

    protected createdOnXmas = (animal: LocalCacheAnimal): string | undefined => {
        const startYear = 2021; // First Christmas event with achievement.
        const animalIssueDate = new Date(animal.createdAt);
        const xmasStartDate = animalIssueDate.getUTCMonth() === 11 && animalIssueDate.getUTCDate() === 24;
        const xmasEndDate = animalIssueDate.getUTCMonth() === 11 && animalIssueDate.getUTCDate() === 25;
        const OrthodoxXmasStartDate = animalIssueDate.getUTCMonth() === 0 && animalIssueDate.getUTCDate() === 6;
        const OrthodoxXmasEndDate = animalIssueDate.getUTCMonth() === 0 && animalIssueDate.getUTCDate() === 7;
        const isAfterOrthodoxStartYear = animalIssueDate.getUTCFullYear() >= 2024; // start of next year;
        const isAfterStartYear = animalIssueDate.getUTCFullYear() >= startYear;

        if (
            ((xmasStartDate || xmasEndDate) && isAfterStartYear) ||
            ((OrthodoxXmasStartDate || OrthodoxXmasEndDate) && isAfterOrthodoxStartYear)
        ) {
            let eventYear = animalIssueDate.getUTCFullYear();
            if (eventYear === 2021 && this.achievementsPermissison.xmasrage) {
                return 'xmasrage';
            } else if (eventYear !== 2022 && this.achievementsPermissison.xmas) {
                if (animalIssueDate.getUTCMonth() === 0) eventYear = eventYear - 1;
                return `xmas${String(eventYear).slice(-2)}`;
            }
        }
    };

    protected createdOnStValentinesDay = (animal: LocalCacheAnimal): string | undefined => {
        const [start, end] = stValentineInterval;
        const animalIssueDate = new Date(animal.createdAt.getTime());
        animalIssueDate.setFullYear(2022);

        if (start <= animalIssueDate && animalIssueDate <= end && this.achievementsPermissison.valentine) {
            return 'valentine';
        }
    };

    protected createdOnHalloween = (animal: LocalCacheAnimal): string | undefined => {
        const startYear = 2023; // First Halloween event with achievement.
        const animalIssueDate = new Date(animal.createdAt);
        const isHalloweenDay = animalIssueDate.getUTCMonth() === 9 && animalIssueDate.getUTCDate() === 31;
        const isHalloween24Exception = animalIssueDate.getUTCMonth() === 10 && animalIssueDate.getUTCDate() === 1;
        const isAfterStartYear = animalIssueDate.getUTCFullYear() >= startYear;

        if (
            (isHalloweenDay && isAfterStartYear) ||
            (animalIssueDate.getFullYear() === 2024 && isHalloween24Exception)
        ) {
            if (this.achievementsPermissison.hween) {
                const eventYear = String(animalIssueDate.getUTCFullYear()).slice(-2);
                return `hween${eventYear}`;
            }
        }
    };

    protected isOneStep = (): string | undefined => {
        if (this.previousWasJackpot && this.achievementsPermissison.onestep) {
            return 'onestep';
        }
    };

    protected lastIsOneStep = (animal: LocalCacheAnimal): LocalCacheAnimal => {
        if (isJackpot(animal)) {
            const previousAnimal = this.animalsCache.getLast();
            if (previousAnimal && this.achievementsPermissison.onestep) {
                return previousAnimal;
            }
        }
    };

    protected lastAndNextAreOneStep = (
        animal: LocalCacheAnimal,
        arr: LocalCacheAnimal[],
        index: number,
    ): { previous: boolean; next: boolean } => {
        if (isJackpot(animal) && this.achievementsPermissison.onestep) {
            const previousAnimal = arr[index - 1];
            const nextAnimal = arr[index + 1];

            return { previous: !!previousAnimal, next: !!nextAnimal };
        }
    };

    protected grownFromDuckling = (animal: LocalCacheAnimal): string | undefined => {
        if (
            this.achievementsPermissison.grownup &&
            animal.createdAt < spiceIntegrationTime &&
            isGenesis(animal) &&
            animal.grownFrom
        ) {
            return 'grownup';
        }
    };

    protected isRarityDestroyer = (animal: LocalCacheAnimal): string => {
        if (
            !isGenesis(animal) &&
            !isJackpot(animal) &&
            this.achievementsPermissison.destroyer &&
            this.getAssetsByGenotype(animal).length === 1
        ) {
            return 'destroyer';
        }
    };

    protected satisfiesMultiGen = (animal: LocalCacheAnimal): string => {
        const genesCount = this.getGenesCount(animal);
        const assetsWithSameGenesAmount = this.metGenesAmount.get(genesCount) ?? 0;

        if (
            !isGenesis(animal) &&
            !isJackpot(animal) &&
            this.achievementsPermissison.multigen &&
            genesCount >= 3 &&
            assetsWithSameGenesAmount <= 5
        ) {
            return 'multigen';
        }
    };

    protected isGenotype1 = (animal: LocalCacheAnimal): string | undefined => {
        if (isGenesis(animal) && this.sameGenotypeQuantity(animal) === 0 && this.achievementsPermissison.genotype1) {
            return 'genotype1';
        }
    };

    protected isPioneer = (animal: LocalCacheAnimal): string | undefined => {
        if (isGenesis(animal) && this.sameGenotypeQuantity(animal) < 50 && this.achievementsPermissison.pioneer) {
            return 'pioneer';
        }
    };

    protected isGeneration1 = (animal: LocalCacheAnimal): string | undefined => {
        if (
            !isGenesis(animal) &&
            !isJackpot(animal) &&
            !this.metGenerations.has(animal.generation) &&
            this.achievementsPermissison.generation1
        ) {
            return 'generation1';
        }
    };

    protected isGuardAnimal = (animal: LocalCacheAnimal) => {
        if (this.achievementsPermissison.guard) {
            animal.parents.forEach((assetId) => {
                const parent = this.animalsCache.get(assetId);
                if (!parent) {
                    return;
                }
                if (!haveSimilarGenes(animal, parent)) {
                    return 'guard';
                }
            });
        }
    };

    protected updateProps = ({ assetId, name, genesTemplate, generation }: LocalCacheAnimal): void => {
        if (generation === 'J') {
            return;
        }
        const genesCount = this.getGenesCount({ name });
        const genotype = this.getGenotype({ generation, genesTemplate });
        this.assetsByGenotype.set(genotype, [...this.getAssetsByGenotype({ generation, genesTemplate }), assetId]);
        this.metGenesAmount.set(genesCount, (this.metGenesAmount.get(genesCount) ?? 1) + 1);
        this.metGenerations.set(generation, (this.metGenerations.get(generation) ?? 1) + 1);
    };

    protected constructor() {}

    setup = async (
        { currentHeight }: { currentHeight: number },
        ignoreFile?: { production: string[]; development: string[] },
    ): Promise<void> => {
        const animalsCache = await this.repository.getUntilHeight(currentHeight);
        const filteredAnimals = this.filterBrokenAnimals(animalsCache, ignoreFile);
        this.animalsCache.add(...filteredAnimals);
        const finishedGenesisMap = this.FINISHED_GENES.reduce(
            (map, gene) => map.set(gene, []),
            new Map<string, Array<{ assetId: string; issueNumber: number }>>(),
        );
        if (this.achievementsPermissison.lasttrain) {
            for (const animal of filteredAnimals) {
                try {
                    this.previousWasJackpot = isJackpot(animal);
                    if (isGenesis(animal)) {
                        const gene = getGenesisGene(animal);
                        if (finishedGenesisMap.has(gene)) {
                            finishedGenesisMap.get(gene).push({
                                assetId: animal.assetId,
                                issueNumber: animal.issueNumber,
                            });
                        }
                    }
                    this.updateProps(animal);
                } catch (error) {
                    console.error(`[ERROR][AnimalsAchievementsProcessor.setup] Error processing animal:`, {
                        assetId: animal.assetId,
                        name: animal.name,
                        issueNumber: animal.issueNumber,
                        error: error.message,
                    });
                    throw error;
                }
            }
        }
    };

    protected filterBrokenAnimals = (animals: LocalCacheAnimal[], ignoreFile?): LocalCacheAnimal[] => {
        const ENV_TYPE = process.env.NODE_ENV || 'production';

        if (ignoreFile) {
            return animals.filter((animal) => !ignoreFile[ENV_TYPE].includes(animal.assetId));
        }
        return animals;
    };

    processNewAnimal = async (animal: LocalCacheAnimal): Promise<void> => {
        const isJackpotAnimal = isJackpot(animal);
        const achievementsUpdater = new AchievementsUpdater(this.repository);
        const achievements = [
            this.isFirstAnimalEver(animal),
            this.isAnniversaryAnimal(animal),
            this.isMillesimalAnimal(animal),
            this.createdOnEaster(animal),
            this.createdOnXmas(animal),
            this.createdOnStValentinesDay(animal),
            this.createdOnHalloween(animal),
            this.grownFromDuckling(animal),
            this.isOneStep(),
            this.isAnniversaryAnimalByColor(animal),
            this.isGenotype1(animal),
            this.isPioneer(animal),
            this.isGeneration1(animal),
            this.isRarityDestroyer(animal),
            this.satisfiesMultiGen(animal),
            this.isGuardAnimal(animal),
        ].filter((achievement): achievement is string => Boolean(achievement));

        const lastAssetId = this.lastIsOneStep(animal)?.assetId;
        if (lastAssetId) {
            await achievementsUpdater.add(lastAssetId, 'onestep');
        }

        await achievementsUpdater.addMany(animal.assetId, achievements);
        await achievementsUpdater.insert();
        this.previousWasJackpot = isJackpotAnimal;
        this.updateProps(animal);
        this.animalsCache.add(animal);
    };

    processNftAuctionInit = (auctionId: auctionId, assetId: assetId, currency: assetId | 'WAVES'): void => {
        if (this.animalsCache.has(assetId)) {
            this.auctions.set(auctionId, { assetId, currency });
        }
    };

    processNftSell = async (auctionId: auctionId, stateUpdate: ParsedStateUpdate): Promise<void> => {
        const auction = this.auctions.get(auctionId);
        if (!auction) {
            return;
        }
        const achievementsUpdater = new AchievementsUpdater(this.repository);
        const { assetId, currency } = auction;
        const finalPrice = findDataEntryByKey(`auction_${auctionId}_finalPrice`, stateUpdate.dataEntries) ?? {
            value: '0',
        };
        const price = parseInt(finalPrice.value, 10);

        if (this.achievementsPermissison.waves1000) {
            if (currency === 'WAVES' && price >= 1000e8) {
                achievementsUpdater.add(assetId, '1000waves');
            } else if (currency === EGG_ASSET_ID && price >= 100e8) {
                achievementsUpdater.add(assetId, '1000waves');
            }
        }

        this.auctions.delete(auctionId);
        await achievementsUpdater.update();
    };

    updateLastTrainAnimals = async (lastTrainAnimalsMap) => {
        const achievementsUpdater = new AchievementsUpdater(this.repository);
        for (const key of Object.keys(lastTrainAnimalsMap)) {
            try {
                lastTrainAnimalsMap[key] = lastTrainAnimalsMap[key].slice(-10);
                for (const animal of lastTrainAnimalsMap[key]) {
                    achievementsUpdater.add(animal.assetId, 'lasttrain');
                    this.updateProps(animal);
                    await achievementsUpdater.insert();
                }
            } catch (err) {
                console.error('[ERROR][UPDATE LAST TRAIN]:', err);
            }
        }
    };

    processUpdateExistingAnimals = async (
        animals: LocalCacheAnimal[],
        ignoreFile?: { production: string[]; development: string[] },
    ) => {
        const filteredAnimals = this.filterBrokenAnimals(animals, ignoreFile);
        this.animalsCache.add(...filteredAnimals);
        const allAnimals = this.animalsCache.getAll().reverse();
        const achievementsUpdater = new AchievementsUpdater(this.repository);

        const fetchBidData = await axios.get(
            `${NODE_URL}/addresses/data/${AUCTION_DAPP_ADDRESS}?matches=.%2A(_bid_.*_data).%2A`,
        );
        const fetchEggSell = await axios.get(
            `${NODE_URL}/addresses/data/${AUCTION_DAPP_ADDRESS}?matches=.%2A(_eggSell).%2A`,
        );
        const bidData = fetchBidData.data;
        const eggSellData = fetchEggSell.data;

        for (const animal of allAnimals) {
            const isJackpotAnimal = isJackpot(animal);

            const achievements = [
                this.isFirstAnimalEver(animal),
                this.isAnniversaryAnimal(animal),
                this.isMillesimalAnimal(animal),
                this.createdOnEaster(animal),
                this.createdOnXmas(animal),
                this.createdOnStValentinesDay(animal),
                this.createdOnHalloween(animal),
                this.grownFromDuckling(animal),
                this.isAnniversaryAnimalByColor(animal),
                this.isGenotype1(animal),
                this.isPioneer(animal),
                this.isGeneration1(animal),
                this.isRarityDestroyer(animal),
                this.satisfiesMultiGen(animal),
                this.isGuardAnimal(animal),
            ].filter((achievement): achievement is string => Boolean(achievement));

            achievementsUpdater.addMany(animal.assetId, achievements);

            const onestep = this.lastAndNextAreOneStep(animal, allAnimals, allAnimals.indexOf(animal));
            if (onestep) {
                if (onestep.previous) {
                    achievementsUpdater.add(allAnimals[allAnimals.indexOf(animal) - 1].assetId, 'onestep');
                }
                if (onestep.next) {
                    achievementsUpdater.add(allAnimals[allAnimals.indexOf(animal) + 1].assetId, 'onestep');
                }
            }

            if (this.achievementsPermissison.waves1000) {
                bidData.find((bidData) => {
                    try {
                        const nftId = bidData.key.split('_')[1];
                        if (nftId === animal.assetId) {
                            const bidDetails = JSON.parse(bidData.value);

                            if (bidDetails.status === 'finished') {
                                const nftEggSellData = eggSellData.find((eggData) => {
                                    return eggData.key.includes(bidDetails.auctionId);
                                });

                                if (nftEggSellData && nftEggSellData.value && bidDetails.amount >= 1e10) {
                                    achievementsUpdater.add(animal.assetId, '1000waves');
                                } else if (
                                    ((nftEggSellData && !nftEggSellData.value) || !nftEggSellData) &&
                                    bidDetails.amount >= 1e11
                                ) {
                                    achievementsUpdater.add(animal.assetId, '1000waves');
                                }
                            }
                        }
                    } catch (err) {
                        console.log(`ERROR: ${animal.assetId} \n ${bidData.value} \n ${err}`);
                    }
                });
            }
            await achievementsUpdater.add(animal.assetId);
            this.updateProps(animal);

            this.previousWasJackpot = isJackpotAnimal;
        }
        await achievementsUpdater.update();

        if (this.achievementsPermissison.lasttrain) {
            const lastTrainAnimalsMap = allAnimals
                .filter((animal) => animal.generation === 'G' && this.FINISHED_GENES.includes(animal.genesTemplate[1]))
                .reduce((acc, animal) => {
                    if (!acc[animal.genesTemplate]) {
                        acc[animal.genesTemplate] = [];
                    }
                    acc[animal.genesTemplate].push(animal);
                    return acc;
                }, {});

            await this.updateLastTrainAnimals(lastTrainAnimalsMap);
        }
    };
}

export default AnimalsAchievementsProcessor;
