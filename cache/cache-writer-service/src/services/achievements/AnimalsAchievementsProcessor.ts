import axios from 'axios';
import { configService } from '../../../../cache-common/ConfigService';
import { getGenesisGene, haveSimilarGenes, isGenesis, isJackpot } from '../../domain/ducks';
import { findDataEntryByKey } from '../../domain/filters';
import type { AchievementsPermissions, AnimalsRepository, LocalCacheAnimal, ParsedStateUpdate } from '../../types';
import AchievementsLocalCache from './AchievementsLocalCache';
import AchievementsUpdater from './AchievementsUpdater';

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

    protected isFirstAnimalEver = ({ issueNumber }: LocalCacheAnimal) => issueNumber === 1;

    protected isAnniversaryAnimal = ({ issueNumber }: LocalCacheAnimal) => issueNumber % 100 === 0;

    protected isMillesimalAnimal = ({ issueNumber }: LocalCacheAnimal) => issueNumber % 1000 === 0;

    protected isAnniversaryAnimalByColor = ({ color }: LocalCacheAnimal) => {
        const issueNumberByColor = this.animalsCountByColor.get(color) + 1;
        this.animalsCountByColor.set(color, issueNumberByColor);

        return issueNumberByColor % 100 === 0;
    };

    protected createdOnXmas = (animal: LocalCacheAnimal): boolean => {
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
            const start = new Date(animalIssueDate);
            const end = new Date(animalIssueDate);
            start.setUTCHours(0, 0, 0, 0);
            end.setUTCHours(23, 59, 59, 999);

            return start <= animalIssueDate && animalIssueDate <= end;
        }
        return false;
    };

    protected createdOnStValentinesDay = (animal: LocalCacheAnimal): boolean => {
        const [start, end] = stValentineInterval;
        const animalIssueDate = new Date(animal.createdAt.getTime());
        animalIssueDate.setFullYear(2022);

        return start <= animalIssueDate && animalIssueDate <= end;
    };

    protected createdOnHalloween = (animal: LocalCacheAnimal): boolean => {
        const startYear = 2023; // First haloween event with achievement (not sure).
        const animalIssueDate = new Date(animal.createdAt);
        const isHalloweenDay = animalIssueDate.getUTCMonth() === 9 && animalIssueDate.getUTCDate() === 31;
        const isHallowen24Exception = animalIssueDate.getUTCMonth() === 10 && animalIssueDate.getUTCDate() === 1;
        const isAfterStartYear = animalIssueDate.getUTCFullYear() >= startYear;

        if ((isHalloweenDay && isAfterStartYear) || (animalIssueDate.getFullYear() === 2024 && isHallowen24Exception)) {
            const start = new Date(animalIssueDate);
            const end = new Date(animalIssueDate);
            start.setUTCHours(0, 0, 0, 0);
            end.setUTCHours(23, 59, 59, 999);

            return start <= animalIssueDate && animalIssueDate <= end;
        }
        return false;
    };

    protected grownFromDuckling = (animal: LocalCacheAnimal): boolean => animal.createdAt < spiceIntegrationTime;

    protected isRarityDestroyer = (animal: LocalCacheAnimal): boolean => {
        return this.getAssetsByGenotype(animal).length === 1;
    };

    protected isRarityDestroyerForExisting = (animal: LocalCacheAnimal): boolean => {
        return this.getAssetsByGenotype(animal).length === 2;
    };

    protected satisfiesMultiGen = (animal: LocalCacheAnimal): boolean => {
        const genesCount = this.getGenesCount(animal);
        const assetsWithSameGenesAmount = this.metGenesAmount.get(genesCount) ?? 0;

        return genesCount >= 3 && assetsWithSameGenesAmount <= 5;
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
        const isGenesisAnimal = isGenesis(animal);
        const achievementsUpdater = new AchievementsUpdater(this.repository);

        if (this.isFirstAnimalEver(animal) && this.achievementsPermissison.first) {
            achievementsUpdater.add(animal.assetId, 'first');
        }

        if (this.isAnniversaryAnimal(animal) && this.achievementsPermissison.total100) {
            achievementsUpdater.add(animal.assetId, 'total100');
        }

        if (this.isMillesimalAnimal(animal) && this.achievementsPermissison.millesimal) {
            achievementsUpdater.add(animal.assetId, 'millesimal');
        }

        if (this.createdOnXmas(animal)) {
            let eventYear = animal.createdAt.getUTCFullYear();
            if (eventYear === 2021 && this.achievementsPermissison.xmasrage) {
                achievementsUpdater.add(animal.assetId, `xmasrage`);
            } else if (eventYear !== 2022 && this.achievementsPermissison.xmas) {
                if (animal.createdAt.getUTCMonth() == 0) eventYear = eventYear - 1;
                achievementsUpdater.add(animal.assetId, `xmas${String(eventYear).slice(-2)}`);
            }
        }

        if (this.createdOnStValentinesDay(animal) && this.achievementsPermissison.valentine) {
            achievementsUpdater.add(animal.assetId, 'valentine');
        }

        if (this.createdOnHalloween(animal) && this.achievementsPermissison.hween) {
            const eventYear = String(animal.createdAt.getUTCFullYear()).slice(-2);
            achievementsUpdater.add(animal.assetId, `hween${eventYear}`);
        }

        if (isGenesis(animal) && this.grownFromDuckling(animal) && this.achievementsPermissison.grownup) {
            achievementsUpdater.add(animal.assetId, 'grownup');
        }

        if (this.previousWasJackpot && this.achievementsPermissison.onestep) {
            achievementsUpdater.add(animal.assetId, 'onestep');
        }

        if (isJackpotAnimal) {
            const previousAnimal = this.animalsCache.getLast();
            if (previousAnimal && this.achievementsPermissison.onestep) {
                achievementsUpdater.add(previousAnimal.assetId, 'onestep');
            }
        } else if (this.isAnniversaryAnimalByColor(animal) && this.achievementsPermissison.color100) {
            achievementsUpdater.add(animal.assetId, 'color100');
        }

        if (isGenesisAnimal) {
            const sameGenotypeQuantity = this.sameGenotypeQuantity(animal);

            if (sameGenotypeQuantity === 0 && this.achievementsPermissison.genotype1) {
                achievementsUpdater.add(animal.assetId, 'genotype1');
            }
            if (sameGenotypeQuantity < 50 && this.achievementsPermissison.pioneer) {
                achievementsUpdater.add(animal.assetId, 'pioneer');
            }
        }

        if (!isGenesisAnimal && !isJackpotAnimal) {
            if (!this.metGenerations.has(animal.generation) && this.achievementsPermissison.generation1) {
                achievementsUpdater.add(animal.assetId, 'generation1');
            }
            if (this.isRarityDestroyer(animal) && this.achievementsPermissison.destroyer) {
                achievementsUpdater.add(animal.assetId, 'destroyer');
            }
            if (this.satisfiesMultiGen(animal) && this.achievementsPermissison.multigen) {
                achievementsUpdater.add(animal.assetId, 'multigen');
            }
        }

        if (this.achievementsPermissison.guard) {
            animal.parents.forEach((assetId) => {
                const parent = this.animalsCache.get(assetId);
                if (!parent) {
                    return;
                }
                if (!haveSimilarGenes(animal, parent)) {
                    achievementsUpdater.add(parent.assetId, 'guard');
                }
            });
        }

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

        const fetchBidData = await axios.get(
            `${NODE_URL}/addresses/data/${AUCTION_DAPP_ADDRESS}?matches=.%2A(_bid_.*_data).%2A`,
        );
        const fetchEggSell = await axios.get(
            `${NODE_URL}/addresses/data/${AUCTION_DAPP_ADDRESS}?matches=.%2A(_eggSell).%2A`,
        );
        const bidData = fetchBidData.data;
        const eggSellData = fetchEggSell.data;

        allAnimals.map(async (animal, index, arr) => {
            const achievementsUpdater = new AchievementsUpdater(this.repository);
            const isJackpotAnimal = isJackpot(animal);
            const isGenesisAnimal = isGenesis(animal);

            if (this.isFirstAnimalEver(animal) && this.achievementsPermissison.first) {
                achievementsUpdater.add(animal.assetId, 'first');
            }

            if (this.isAnniversaryAnimal(animal) && this.achievementsPermissison.total100) {
                achievementsUpdater.add(animal.assetId, 'total100');
            }

            if (this.isMillesimalAnimal(animal) && this.achievementsPermissison.millesimal) {
                achievementsUpdater.add(animal.assetId, 'millesimal');
            }

            if (this.createdOnXmas(animal)) {
                let eventYear = animal.createdAt.getUTCFullYear();
                if (eventYear === 2021 && this.achievementsPermissison.xmasrage) {
                    achievementsUpdater.add(animal.assetId, `xmasrage`);
                } else if (eventYear !== 2022 && this.achievementsPermissison.xmas) {
                    if (animal.createdAt.getUTCMonth() == 0) eventYear = eventYear - 1;
                    achievementsUpdater.add(animal.assetId, `xmas${String(eventYear).slice(-2)}`);
                }
            }

            if (this.createdOnStValentinesDay(animal) && this.achievementsPermissison.valentine) {
                achievementsUpdater.add(animal.assetId, 'valentine');
            }

            if (this.createdOnHalloween(animal) && this.achievementsPermissison.hween) {
                const eventYear = String(animal.createdAt.getUTCFullYear()).slice(-2);
                achievementsUpdater.add(animal.assetId, `hween${eventYear}`);
            }

            if (isGenesis(animal) && this.grownFromDuckling(animal) && this.achievementsPermissison.grownup) {
                achievementsUpdater.add(animal.assetId, 'grownup');
            }

            if (isJackpotAnimal) {
                const previousAnimal = arr[index - 1];
                const nextAnimal = arr[index + 1];
                if (previousAnimal && this.achievementsPermissison.onestep) {
                    achievementsUpdater.add(previousAnimal.assetId, 'onestep');
                }
                if (nextAnimal && this.achievementsPermissison.onestep) {
                    achievementsUpdater.add(nextAnimal.assetId, 'onestep');
                }
            } else if (this.isAnniversaryAnimalByColor(animal) && this.achievementsPermissison.color100) {
                achievementsUpdater.add(animal.assetId, 'color100');
            }

            if (isGenesisAnimal) {
                const sameGenotypeQuantity = this.sameGenotypeQuantity(animal);

                if (sameGenotypeQuantity === 0 && this.achievementsPermissison.genotype1) {
                    achievementsUpdater.add(animal.assetId, 'genotype1');
                }
                if (sameGenotypeQuantity < 50 && this.achievementsPermissison.pioneer) {
                    achievementsUpdater.add(animal.assetId, 'pioneer');
                }
            }

            if (!isGenesisAnimal && !isJackpotAnimal) {
                if (!this.metGenerations.has(animal.generation) && this.achievementsPermissison.generation1) {
                    achievementsUpdater.add(animal.assetId, 'generation1');
                }
                if (this.isRarityDestroyer(animal) && this.achievementsPermissison.destroyer) {
                    achievementsUpdater.add(animal.assetId, 'destroyer');
                }

                if (this.satisfiesMultiGen(animal) && this.achievementsPermissison.multigen) {
                    achievementsUpdater.add(animal.assetId, 'multigen');
                }
            }

            if (this.achievementsPermissison.guard) {
                animal?.parents?.forEach((assetId) => {
                    const parent = this.animalsCache.get(assetId);
                    if (!parent) {
                        return;
                    }
                    if (!haveSimilarGenes(animal, parent)) {
                        achievementsUpdater.add(parent.assetId, 'guard');
                    }
                });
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

            this.updateProps(animal);

            await achievementsUpdater.update();
            this.previousWasJackpot = isJackpotAnimal;
        });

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
