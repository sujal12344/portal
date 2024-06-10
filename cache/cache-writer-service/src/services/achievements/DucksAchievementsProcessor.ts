import { configService } from '../../../../cache-common/ConfigService';

import type { LocalCacheDuck, ParsedStateUpdate } from '../../types';
import { getGenesisGene, haveSimilarGenes, isGenesis, isJackpot } from '../../domain/ducks';
import { findDataEntryByKey } from '../../domain/filters';
import ducksRepository from '../../repositories/ducks';
import { unique } from '../../utils/lists';
import AchievementsDucksLocalCache from './AchievementsDucksLocalCache';
import AchievementsUpdater from './AchievementsUpdater';
import { blockchainCursor, nftsBlockchainCursor } from '../locator';
import IgnoreDucks from '../../files-error/ignore-ducks.json';

const EGG_ASSET_ID = configService.getValue('EGG_ASSET_ID');

const xmasInterval = [new Date('2022-12-24T12:00:00Z'), new Date('2022-12-25T23:59:00Z')];
const stValentineInterval = [new Date('2022-02-14T00:00:00Z'), new Date('2022-02-14T23:59:00Z')];
const halloweenInterval = [new Date('2024-10-31T00:00:00Z'), new Date('2024-10-31T23:59:00Z')];
const spiceIntegrationTime = new Date('2022-10-12T10:08:19.000Z');

const FINISHED_GENES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const COLORS = ['R', 'G', 'B', 'Y'];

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
 */

class DucksAchievementsProcessor {
    private static _instance: DucksAchievementsProcessor;

    static getInstance(): DucksAchievementsProcessor {
        if (!DucksAchievementsProcessor._instance) {
            DucksAchievementsProcessor._instance = new DucksAchievementsProcessor();
        }
        return DucksAchievementsProcessor._instance;
    }

    private ducksCache = new AchievementsDucksLocalCache();
    private ducksCountByColor = new Map<string, number>();
    private assetsByGenotype = new Map<string, string[]>();
    private metGenesAmount = new Map<number, number>();
    private metGenerations = new Map<string, number>();
    private auctions = new Map<auctionId, { assetId: duckId; currency: assetId | 'WAVES' }>();
    private previousWasJackpot = false;

    private getGenotype = ({ generation, genesTemplate }: { generation: string; genesTemplate: string }) =>
        `${genesTemplate}-${generation}`;

    private getGenesCount = ({ name }: { name: string }): number => unique(name.split('-')[1].split('')).length;

    private getAssetsByGenotype = (duck: { generation: string; genesTemplate: string }): string[] => {
        const genotype = this.getGenotype(duck);

        return this.assetsByGenotype.get(genotype) ?? [];
    };

    private sameGenotypeQuantity = (duck: { generation: string; genesTemplate: string }): number => {
        return this.getAssetsByGenotype(duck).length;
    };

    private isFirstDuckEver = ({ issueNumber }: LocalCacheDuck) => issueNumber === 1;

    private isAnniversaryDuck = ({ issueNumber }: LocalCacheDuck) => issueNumber % 100 === 0;

    private isAnniversaryDuckByColor = ({ color }: LocalCacheDuck) => {
        const issueNumberByColor = this.ducksCountByColor.get(color) + 1;
        this.ducksCountByColor.set(color, issueNumberByColor);

        return issueNumberByColor % 100 === 0;
    };

    private createdOnXmas = (duck: LocalCacheDuck): boolean => {
        const [start, end] = xmasInterval;
        const duckIssueDate = new Date(duck.createdAt.getTime());
        duckIssueDate.setFullYear(2022);

        return start < duckIssueDate && duckIssueDate <= end;
    };

    private createdOnStValentinesDay = (duck: LocalCacheDuck): boolean => {
        const [start, end] = stValentineInterval;
        const duckIssueDate = new Date(duck.createdAt.getTime());
        duckIssueDate.setFullYear(2022);

        return start <= duckIssueDate && duckIssueDate <= end;
    };

    private createdOnHalloween = (duck: LocalCacheDuck): boolean => {
        const [start, end] = halloweenInterval;
        const duckIssueDate = new Date(duck.createdAt.getTime());
        duckIssueDate.setFullYear(2024);

        return start <= duckIssueDate && duckIssueDate <= end;
    };

    private grownFromDuckling = (duck: LocalCacheDuck): boolean => {
        if (duck.createdAt > spiceIntegrationTime) {
            return false;
        }
        return !!duck.grownFrom;
    };

    private isRarityDestroyer = (duck: LocalCacheDuck): boolean => {
        return this.getAssetsByGenotype(duck).length === 1;
    };

    private satisfiesMultiGen = (duck: LocalCacheDuck): boolean => {
        const genesCount = this.getGenesCount(duck);
        const assetsWithSameGenesAmount = this.metGenesAmount.get(genesCount) ?? 0;

        return genesCount >= 3 && assetsWithSameGenesAmount <= 5;
    };

    private updateProps = ({ assetId, name, genesTemplate, generation }: LocalCacheDuck): void => {
        if (generation === 'J') {
            return;
        }
        const genesCount = this.getGenesCount({ name });
        const genotype = this.getGenotype({ generation, genesTemplate });

        this.assetsByGenotype.set(genotype, [...this.getAssetsByGenotype({ generation, genesTemplate }), assetId]);
        this.metGenesAmount.set(genesCount, (this.metGenesAmount.get(genesCount) ?? 0) + 1);
        this.metGenerations.set(generation, (this.metGenerations.get(generation) ?? 0) + 1);
    };

    private processLastTrain = async (finishedGenesisMap: Map<string, string[]>): Promise<void> => {
        if (nftsBlockchainCursor.height !== blockchainCursor.height) {
            return;
        }
        const achievementsUpdater = new AchievementsUpdater();

        for (const genesisAssets of finishedGenesisMap.values()) {
            genesisAssets.slice(-10).forEach((assetId) => {
                achievementsUpdater.add(assetId, 'lasttrain');
            });
        }

        await achievementsUpdater.update();
    };

    private constructor() {
        COLORS.forEach((color) => {
            this.ducksCountByColor.set(color, 0);
        });
    }

    private filterBrokenDucks = (ducks: LocalCacheDuck[]): LocalCacheDuck[] => {
        const ENV_TYPE = process.env.NODE_ENV || 'production';
        console.log('ENV_TYPE', ENV_TYPE);
        return ducks.filter((duck) => !IgnoreDucks[ENV_TYPE].includes(duck.assetId));
    };

    setup = async ({ currentHeight }: { currentHeight: number }): Promise<void> => {
        const ducksCache = await ducksRepository.getUntilHeight(currentHeight);
        const filteredDucks = this.filterBrokenDucks(ducksCache);

        this.ducksCache.add(...filteredDucks);
        const finishedGenesisMap = FINISHED_GENES.reduce((map, gene) => map.set(gene, []), new Map<string, string[]>());

        for (const duck of filteredDucks) {
            /* if (!duck?.generation) {
                console.log('=========GENERATION=========');
                console.log(duck);
                console.log('++++++++++++END GENERATION++++++++++++');
            }
            if (!duck?.name) {
                console.log('=========GENES Name=========');
                console.log(duck);
                console.log('++++++++++++END GENES Name++++++++++++');
            }

            if (!duck?.generation && !duck?.name) {
                console.log('=========GENES Generation=========');
                console.log(duck);
                console.log('++++++++++++END GENES Generation++++++++++++');
            } */

            this.previousWasJackpot = isJackpot(duck);
            if (isGenesis(duck)) {
                const gene = getGenesisGene(duck);
                if (finishedGenesisMap.has(gene)) {
                    finishedGenesisMap.get(gene).push(duck.assetId);
                }
            }
            this.updateProps(duck);
        }

        await this.processLastTrain(finishedGenesisMap);
    };

    processNewDuck = async (duck: LocalCacheDuck): Promise<void> => {
        const isJackpotDuck = isJackpot(duck);
        const isGenesisDuck = isGenesis(duck);
        const achievementsUpdater = new AchievementsUpdater();

        if (this.isFirstDuckEver(duck)) {
            achievementsUpdater.add(duck.assetId, 'first');
        }
        if (this.isAnniversaryDuck(duck)) {
            achievementsUpdater.add(duck.assetId, 'total100');
        }

        if (this.createdOnXmas(duck)) {
            achievementsUpdater.add(duck.assetId, 'xmasrage');
        }

        if (this.createdOnStValentinesDay(duck)) {
            achievementsUpdater.add(duck.assetId, 'valentine');
        }

        if (this.createdOnHalloween(duck)) {
            achievementsUpdater.add(duck.assetId, 'halloween');
        }

        if (this.grownFromDuckling(duck)) {
            achievementsUpdater.add(duck.assetId, 'grownup');
        }

        if (this.previousWasJackpot) {
            achievementsUpdater.add(duck.assetId, 'onestep');
        }

        if (isJackpotDuck) {
            const previousDuck = this.ducksCache.getLast();
            if (previousDuck) {
                achievementsUpdater.add(previousDuck.assetId, 'onestep');
            }
        } else if (this.isAnniversaryDuckByColor(duck)) {
            achievementsUpdater.add(duck.assetId, 'color100');
        }

        if (isGenesisDuck) {
            const sameGenotypeQuantity = this.sameGenotypeQuantity(duck);

            if (sameGenotypeQuantity === 0) {
                achievementsUpdater.add(duck.assetId, 'genotype1');
            }
            if (sameGenotypeQuantity < 50) {
                achievementsUpdater.add(duck.assetId, 'pioneer');
            }
        }

        if (!isGenesisDuck && !isJackpotDuck) {
            if (!this.metGenerations.has(duck.generation)) {
                achievementsUpdater.add(duck.assetId, 'generation1');
            }
            if (this.isRarityDestroyer(duck)) {
                achievementsUpdater.add(duck.assetId, 'destroyer');
            }
        }

        if (this.satisfiesMultiGen(duck)) {
            achievementsUpdater.add(duck.assetId, 'multigen');
        }

        duck.parents.forEach((assetId) => {
            const parent = this.ducksCache.get(assetId);
            if (!parent) {
                return;
            }
            if (!haveSimilarGenes(duck, parent)) {
                achievementsUpdater.add(parent.assetId, 'guard');
            }
        });

        await achievementsUpdater.update();
        this.previousWasJackpot = isJackpotDuck;
        this.updateProps(duck);
        this.ducksCache.add(duck);
    };

    processNftAuctionInit = (auctionId: auctionId, assetId: assetId, currency: assetId | 'WAVES'): void => {
        if (this.ducksCache.has(assetId)) {
            this.auctions.set(auctionId, { assetId, currency });
        }
    };

    processNftSell = async (auctionId: auctionId, stateUpdate: ParsedStateUpdate): Promise<void> => {
        const auction = this.auctions.get(auctionId);
        if (!auction) {
            return;
        }
        const achievementsUpdater = new AchievementsUpdater();
        const { assetId, currency } = auction;
        const finalPrice = findDataEntryByKey(`auction_${auctionId}_finalPrice`, stateUpdate.dataEntries) ?? {
            value: '0',
        };
        const price = parseInt(finalPrice.value, 10);

        if (currency === 'WAVES' && price >= 1000e8) {
            achievementsUpdater.add(assetId, '1000waves');
        }
        if (currency === EGG_ASSET_ID && price >= 100e8) {
            achievementsUpdater.add(assetId, '1000waves');
        }

        this.auctions.delete(auctionId);
        await achievementsUpdater.update();
    };
}

export default DucksAchievementsProcessor;
