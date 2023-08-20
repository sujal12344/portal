import type {
    AssetDetails,
    ContractStringData,
    HatchingTurtlesParams,
    ITransaction,
    PossibleTurtle,
} from '../../types';
import type CommonAssetsService from '../assets';
import type CommonTransactionService from '../transaction';
import { TURTLE_GENERATION_NAMES } from '../../constants';
import Cache from '../../structures/Cache';
import BiMap from '../../structures/BiMap';
import { getAddress } from '../../domain/constants';
import { collectContractDataToObject, getDataKeyPart, getKeyPart } from '../../domain/contract-data';
import { isJackpot } from '../../domain/ducks';
import { split, withCache } from '../../utils';
import AbstractDataFetcher from '../AbstractDataFetcher';
import type { BreedingTurtle, Children, GenotypeAmount } from './data-types';
import { isAddress } from '$shared/domain/guards';
import { TurtleId } from '../turtles-incubator/data-types';

const TURTLES_INCUBATOR_DAPP_ADDRESS = getAddress('TURTLES_INCUBATOR_DAPP');
const TURTLES_BREEDER_DAPP_ADDRESS = getAddress('TURTLES_BREEDER_DAPP');

const getNftChildrenKey = (nftId) => `asset_${nftId}_children`;

abstract class CommonTurtlesBreedingService extends AbstractDataFetcher {
    protected DAPP_ADDRESS = TURTLES_BREEDER_DAPP_ADDRESS;
    protected abstract DUXPLORER_URL: string;
    protected abstract assetsService: CommonAssetsService;
    protected abstract transactionService: CommonTransactionService;

    private genotypeFamilies = new Cache({ ttl: 60_000 });
    private hasChildrenCache = new Map<assetId, boolean>();

    fetchActiveBreedingList = async (address: addressId): Promise<BiMap<txId, ducklingId>> => {
        const entries = await this.fetchDataMatch<BreedingTurtle>(`${address}_.*?_duckling`);

        return entries.reduce(
            (bimap, { key, value }) => bimap.set(getKeyPart(key, 1), value),
            new BiMap<txId, ducklingId>(),
        );
    };

    getActiveBreedings = async (address: string): Promise<txId[]> => {
        const { helperService } = this;

        const breedings = await helperService.fetchContractDataByMatch<
            ContractStringData<`${addressId}_${txId}_status`, 'BREEDING_STARTED' | 'BREEDING_FINISHED'>
        >(TURTLES_BREEDER_DAPP_ADDRESS, `${address}_.*?_status`);

        return breedings.filter((breeding) => breeding.value === 'BREEDING_STARTED').map(getDataKeyPart(1));
    };

    fetchBreedingTurtlesParams = async (address: addressId): Promise<HatchingTurtlesParams[]> => {
        if (!isAddress(address)) {
            return [];
        }

        const params = await this.fetchDataMatch(`${address}_.*?`, {
            avoidCache: true,
        });

        const paramsObject = collectContractDataToObject(params) as any;

        return params.reduce((res: HatchingTurtlesParams[], { key, value }) => {
            const [, txId, param] = split(key, '_');

            if (param === 'status' && value === 'BREEDING_STARTED') {
                res.push({
                    txId,
                    address,
                    turtleId: paramsObject[`${address}_${txId}_di`],
                    finishHeight: paramsObject[`${address}_${txId}_fh`],
                    status: paramsObject[`${address}_${txId}_status`],
                });
            }

            return res;
        }, []);
    };

    fetchTurtleIdByHatchTx = async (address: addressId, hatchTxId: txId): Promise<TurtleId | undefined> =>
        this.fetchDataByKey<TurtleId>(`${address}_${hatchTxId}_di`);

    getBreedingFinishHeight = async (address: string, txId: string): Promise<any> => {
        const { fetchData } = this.helperService;
        const { data: breedingFinishHeight } = await fetchData(
            `addresses/data/${TURTLES_BREEDER_DAPP_ADDRESS}/${address}_${txId}_fh`,
        );

        return parseInt(breedingFinishHeight.value);
    };

    getActiveBreeding = async (
        breedTxId: string,
    ): Promise<{ firstTurtle: AssetDetails; secondTurtle: AssetDetails; breedTransaction: ITransaction }> => {
        const breedTransaction = await this.transactionService.getInvokeScriptTransactionInfo(breedTxId);

        if (!breedTransaction) {
            throw new Error(`Transaction ${breedTxId} doesn't exists`);
        }

        const [firstTurtle, secondTurtle] = await Promise.all(
            breedTransaction.payment
                .filter(({ assetId }) => assetId != null)
                .map(({ assetId }) => this.assetsService.fetchAssetDetails<AssetDetails>(assetId!)),
        );

        return {
            firstTurtle,
            secondTurtle,
            breedTransaction,
        };
    };

    getBreededTurtle = async (callerAddress: string, breedTxId: string): Promise<any> => {
        const duckNftId = await this.fetchDataByKey<ContractStringData>(`${callerAddress}_${breedTxId}_di`, {
            avoidCache: true,
        });

        return this.assetsService.fetchAssetDetails(duckNftId?.value ?? '');
    };

    // have to batched because there is a limit of 2048 length of API request of the node
    getNftsChildren = async (nfts: Array<{ assetId: assetId }>): Promise<Map<assetId, boolean>> => {
        const filteredNfts = nfts.filter(({ assetId }) => !this.hasChildrenCache.has(assetId));

        const children = await this.fetchDataByKeys<Children>(
            filteredNfts.map((nft) => getNftChildrenKey(nft.assetId)),
        );

        children.forEach(({ key, value }) => {
            const assetId = getKeyPart(key, 1);

            this.hasChildrenCache.set(assetId, value > 0);
        });

        return this.hasChildrenCache;
    };

    addCanBreed = async <T extends { assetId: assetId; name: string }>(
        nfts: T[],
    ): Promise<Array<T & { canBreed?: boolean }>> => {
        try {
            const haveChildren = await this.getNftsChildren(nfts);

            return nfts.map((nft) => ({
                ...nft,
                canBreed: nft.name && isJackpot(nft) ? false : !haveChildren.get(nft.assetId),
            }));
        } catch (e) {
            return nfts;
        }
    };

    getPossibleTurtlesChildrenNames = (turtleOneName: string, turtleTwoName: string): string[] => {
        const _genes: string[] = [];
        const [, turtleOneGenes, generationColorOne] = turtleOneName.split('-');
        const [, turtleTwoGenes, generationColorTwo] = turtleTwoName.split('-');
        const generationOne = generationColorOne.split('')[0];
        const generationTwo = generationColorTwo.split('')[0];
        const generations = Object.keys(TURTLE_GENERATION_NAMES).sort();
        const currentGenerationIndex = generations.indexOf([generationOne, generationTwo].sort()[1]);
        let newGeneration =
            generations.length > currentGenerationIndex
                ? generations[currentGenerationIndex + 1]
                : generations[currentGenerationIndex];
        newGeneration = newGeneration === 'J' ? generations[currentGenerationIndex + 2] : newGeneration;
        const tmp = turtleOneGenes.split('');
        const turtles = [turtleOneGenes, turtleTwoGenes];
        for (let i = 0; i < 256; i++) {
            // представляем байт i как битовую маску
            for (let j = 0; j < 8; j++) {
                // позиция бита в байте
                tmp[7 - j] = turtles[(i >> j) & 1][7 - j];
            }
            const gene = tmp.join('');
            _genes.push(`TRTL-${gene}-${newGeneration}B`);
        }

        return _genes;
    };

    /**
     * Given two different duck genotypes, calculates the different possible breeds
     * and probabilities of the resulting ducks.
     */
    getPossibleTurtles = async (firstTurtleName: string, secondTurtleName: string): Promise<PossibleTurtle[]> => {
        const { getGenotypePattern } = this.helperService;
        const possibleTurtleNames = this.getPossibleTurtlesChildrenNames(firstTurtleName, secondTurtleName);
        const possibleTurtles = possibleTurtleNames.map((name) => ({
            name,
            issuer: TURTLES_INCUBATOR_DAPP_ADDRESS,
            genotype: getGenotypePattern(name),
        }));
        let genoTypeList = {};
        possibleTurtles.forEach((duck) => {
            if (duck.genotype in genoTypeList) {
                genoTypeList[duck.genotype] = genoTypeList[duck.genotype] + 1;
            } else {
                genoTypeList[duck.genotype] = 1;
            }
        });
        return possibleTurtles.map((turtle) => ({
            ...turtle,
            probability: (genoTypeList[turtle.genotype] / 256) * 100,
        }));
    };

    getGenotypeAmounts = withCache(() => this.fetchDataMatch<GenotypeAmount>('stats_.*?_amount'), 60_000);

    /**
     * Calculates the total probability to get each rarity.
     *
     * @param {Array} buckets
     * @param {Integer} rarity
     * @param {Float} probability
     */
    calculateRarityOdds = (buckets: any, rarity: number, probability: string): void => {
        if (rarity in buckets) {
            const totalProbability = buckets[rarity].totalProbability;
            // eslint-disable-next-line no-param-reassign
            buckets[rarity].totalProbability = parseFloat(totalProbability) + parseFloat(probability);
        } else {
            const bucket = {
                rarity,
                totalProbability: parseFloat(probability),
            };
            // eslint-disable-next-line no-param-reassign
            buckets[bucket.rarity] = bucket;
        }
    };

    /**
     * @param {Set} mergedGenotypesWithCount
     * @returns An object including two lists:
     *  - List of genotype and its rarity and probability to get it
     *  - List of rarity and the total sum of probabilities to get that rarity
     */
    calculateGenotypeRarities = (mergedGenotypesWithCount: any): { rarities: any[]; buckets: any[] } => {
        const uniqueRarity = 100;
        const totalPossibleGenotypes = 256;
        const genotypeRarities: any[] = [];
        const rarityBuckets = [];

        Object.keys(mergedGenotypesWithCount).forEach((genotypeId) => {
            const probability = (
                (parseInt(mergedGenotypesWithCount[genotypeId]) / totalPossibleGenotypes) *
                100
            ).toFixed(2);

            let genotypeRarity = {};
            if (genotypeId in this.genotypeFamilies.data) {
                const genotype = this.genotypeFamilies.data[genotypeId];
                const rarity = Math.round(Math.sqrt(1 / (parseInt(genotype.quantity) + 1)) * 100);

                genotypeRarity = {
                    id: genotypeId,
                    rarity,
                    probability,
                };
                this.calculateRarityOdds(rarityBuckets, rarity, probability);
            } else {
                genotypeRarity = {
                    id: genotypeId,
                    rarity: uniqueRarity,
                    probability,
                };
                this.calculateRarityOdds(rarityBuckets, uniqueRarity, probability);
            }
            genotypeRarities.push(genotypeRarity);
        });
        return {
            rarities: genotypeRarities,
            buckets: rarityBuckets,
        };
    };

    /**
     * Reduce the genes string to the unordered version format:
     - 3A2C3F
     * @param {*} genes The 8 letter genes string
     * @returns The newly reduced genes string
     */
    reduceToGenesFamily = (genes: string): string => {
        const counts = {};
        Array.from(genes).forEach((gene: string) => {
            counts[gene] = (counts[gene] || 0) + 1;
        });

        let genFamily = '';
        Object.keys(counts)
            .sort()
            .forEach((key) => {
                genFamily += counts[key] + key;
            });

        return genFamily;
    };
}

export default CommonTurtlesBreedingService;
