import type CommonHelperService from '../helper';
import { attempt, capitalize, getUrlToPNGithTimeStamp, getUrlToSVGWithTimeStamp, split, urlString } from '../../utils';
import { TURTLE_GENERATION_NAMES, TurtleColorNames, Turtles } from '$shared/constants/turtles';
import { Worlds } from '$shared/enums';
import { TURTLE_COLORS } from '$shared/constants';
import {
    AssetDetails,
    ITurtleParamsFromGenotype,
    ITurtlesDetails,
    WithAchievements,
    WithRarityParams,
} from '$shared/types';
import CommonTurtlesIncubatorService from '../turtles-incubator';
import CommonAssetsService from '../assets';
import CommonProductionService from '../production';
import CommonTurtlesFarmingService from '../turtles-farming';
import CommonTurtlesBreedingService from '../turtles-breeding';
import { isAddress } from '$shared/domain/guards';
import { getAddress } from '$shared/domain/constants';
import CommonAuctionService from '../auction';
import CommonScanService from '$shared/services/scan';

const TURTLES_INCUBATOR_DAPP_ADDRESS = getAddress('TURTLES_INCUBATOR_DAPP');
const TURTLES_BREEDER_DAPP_ADDRESS = getAddress('TURTLES_BREEDER_DAPP');

abstract class CommonTurtlesService {
    abstract helperService: CommonHelperService;
    abstract assetsService: CommonAssetsService;
    abstract productionService: CommonProductionService;
    abstract turtlesIncubatorService: CommonTurtlesIncubatorService;
    abstract auctionService: CommonAuctionService;
    abstract turtleBreedingService: CommonTurtlesBreedingService;
    abstract turtleFarmingService: CommonTurtlesFarmingService;
    abstract scanService: CommonScanService;
    abstract IMAGES_SERVICE_URL: string;
    abstract APP_URL: string;

    isTurtle = <T extends { name: string }>({ name }: T) => name.indexOf('TRTL-') === 0;

    getTurtleNameFromGene = (geneString: string) => {
        const gene = geneString.startsWith('TRTL-') ? split(geneString, '-')[1] : geneString;
        if (gene in Turtles) {
            return Turtles[gene].name;
        }

        const name = gene
            .split('')
            .map((gene, index) => Turtles[gene]?.[index])
            .join('')
            .toLowerCase();

        return capitalize(name);
    };

    /**
     * @description Returns a link to a duck image by genotype
     *
     * @param {string} genotype
     * @param {object} options
     * @param {boolean} [options.onFarming=false]
     * @param {(string | null)} [options.color=null]
     * @param {boolean} [options.jedi=false]
     * @param {string} [options.assetId='_']
     * @param {Worlds} [options.world=Worlds.None]
     *
     * @return {string}
     */
    getImageByGenotype = (
        genotype: string,
        options?: {
            onPerch?: boolean;
            color?: string | null;
            jedi?: boolean;
            assetId?: assetId;
            world?: Worlds;
            direction?: number;
            grayscale?: boolean;
        },
    ): string => {
        const {
            onPerch = false,
            color = null,
            jedi = false,
            assetId,
            world = Worlds.None,
            direction = 0,
            grayscale = false,
        } = options ?? {};
        const hasDruckGenes = genotype.includes('I');
        const turtleName = `TRTL-${genotype}`;
        return urlString(`${this.IMAGES_SERVICE_URL}/api/images/${getUrlToSVGWithTimeStamp(turtleName)}`, {
            onPerch,
            color,
            jedi,
            druck: hasDruckGenes ? (this.helperService.assetIdAsFloat(assetId ?? '_') > 0.5 ? '1' : '2') : null,
            world,
            assetId,
            direction,
            grayscale,
        });
    };

    getTurtleImageByAssetId = (
        assetId: turtleId | null | undefined,
        params: { filter?: 'grayscale'; cacheTs?: number } = {},
    ) => {
        if (assetId) {
            return urlString(
                `${this.IMAGES_SERVICE_URL}/api${params.cacheTs ? '/uncached' : ''}/turtles/${getUrlToSVGWithTimeStamp(
                    assetId,
                )}`,
                { filter: params.filter },
                params.cacheTs ? `t=${params.cacheTs}` : '',
            );
        }

        return `${this.APP_URL}/img/metaverse/${getUrlToPNGithTimeStamp('ducklization_img')}`;
    };

    getOneTurtle = async (callerAddress: addressId, hatchTxId: txId): Promise<AssetDetails & WithRarityParams> => {
        const duckId = await attempt(
            () => this.turtlesIncubatorService.fetchTurtleIdByHatchTx(callerAddress, hatchTxId),
            {
                interAttemptsSleepTime: 1000,
                maxAttempts: 5,
                isResultSatisfies: (res) => res != null,
            },
        );

        if (!duckId) {
            throw new Error(`Can't find duck id with for ${callerAddress} with transaction ${hatchTxId}`);
        }

        const duck = await this.assetsService.fetchAssetDetails(duckId.value);
        const [duckWithRarity] = await this.productionService.addTurtleRarity([duck]);

        return duckWithRarity;
    };

    //getTurtleGeneration = (name: string): string => name.split('-')[2][0];
    /*
    getTurtleFarmPower = (name: string) => {
        const gene = name.startsWith('TRTL-') ? name.split('-')[1] : name;
        const generation = this.getTurtleGeneration(name);
        if(generation==='J'){
            return 2700;
        }
        else
        {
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
    */
    getOneBreedingTurtle = async (
        callerAddress: addressId,
        hatchTxId: txId,
    ): Promise<AssetDetails & WithRarityParams> => {
        const duckId = await attempt(
            () => this.turtleBreedingService.fetchTurtleIdByHatchTx(callerAddress, hatchTxId),
            {
                interAttemptsSleepTime: 1000,
                maxAttempts: 5,
                isResultSatisfies: (res) => res != null,
            },
        );

        if (!duckId) {
            throw new Error(`Can't find duck id with for ${callerAddress} with transaction ${hatchTxId}`);
        }

        const duck = await this.assetsService.fetchAssetDetails(duckId.value);
        const [duckWithRarity] = await this.productionService.addRarity([duck]);

        return duckWithRarity;
    };

    getTurtleParametersFromGenotype = (
        name: string,
        { assetId, cacheTs }: { assetId?: string; cacheTs?: number } = {},
    ): ITurtleParamsFromGenotype => {
        const [, genoType, generationColor] = name.split('-');
        const generation = generationColor[0];
        const color = generationColor[1];
        const {
            name: generationName,
            number: generationNumber,
            color: bgColor,
        } = TURTLE_GENERATION_NAMES.hasOwnProperty(generation)
            ? TURTLE_GENERATION_NAMES[generation]
            : { name: generation, number: 'N/A', color: 'bg-inverse' };

        const turtleDetails = {
            image: assetId
                ? this.getTurtleImageByAssetId(assetId, { cacheTs })
                : this.getImageByGenotype(`${genoType}-${generationColor}`),
            name: this.getTurtleNameFromGene(genoType),
        };
        const fullColor = TURTLE_COLORS[color];
        const fullColorName = TurtleColorNames[color];
        //const farmPower = this.helperService.getTurtleFarmPower(name);

        return {
            genoType,
            generation,
            color,
            turtleDetails,
            fullColor,
            generationName,
            bgColor,
            fullColorName,
            generationNumber: generationNumber ? generationNumber.toString() : '',
        };
    };

    getUsersTurtlesOnSale = async (address: addressId) => {
        const list = await this.auctionService
            .fetchLockedNftForUser(address)
            .then((list) => list.map((kv) => kv.value).filter(Boolean));

        const assetsDetails = await this.assetsService.fetchAssetsDetails(list);

        return assetsDetails.filter(this.isTurtle).map((turtle) => ({ ...turtle, onSale: true, onFarming: false }));
    };

    getTurtlesOnFarming = async (
        address: addressId,
        { withRewards }: { withRewards: boolean } = { withRewards: false },
    ) => {
        const farmingEntriesByTurtleId = await this.turtleFarmingService.fetchTurtlesParamsOnAddress(address);
        const turtlesOnFarmingDetails = await this.assetsService.fetchAssetsDetails(
            Object.keys(farmingEntriesByTurtleId),
        );

        if (withRewards) {
            const blockchainHeight = await this.helperService.getBlockchainHeight();
            const totalValues = await this.turtleFarmingService.fetchFarmingGlobals();

            return turtlesOnFarmingDetails.map((turtle) => {
                const { farmingParams, toClaim } = this.turtleFarmingService.calculateTurtlesFarmingDetails(
                    farmingEntriesByTurtleId[turtle.assetId] as any,
                    address,
                    turtle.assetId,
                    totalValues,
                    blockchainHeight,
                );

                return {
                    ...turtle,
                    onSale: false,
                    onFarming: true,
                    farmingParams,
                    toClaim,
                    perchColor: null,
                };
            });
        }

        return turtlesOnFarmingDetails.map((duck) => ({ ...duck, onSale: false, onFarming: true }));

        return [];
    };
    getTurtleFp = (name) => {
        return this.helperService.getTurtleFarmPower(name);
    };
    getTurtleGeneration = (name: string) => {
        const [, , [generation]] = split(name, '-');

        return generation;
    };

    isLastGeneration = (name: string) =>
        this.getTurtleGeneration(name) === Object.keys(TURTLE_GENERATION_NAMES).sort().reverse()[0];
    addAchievements = async <T extends { assetId: assetId }>(nfts: T[]): Promise<Array<T & WithAchievements>> => {
        const achievements = await this.scanService.fetchAchievementsForTurtles(nfts);
        return nfts.map((nft) => ({
            ...nft,
            achievements: achievements?.[nft.assetId]?.a
                ? achievements[nft.assetId]
                : {
                      a: [],
                      n: null,
                  },
        }));
    };
    getReadyTurtles = async (
        address,
        options: {
            getFreeTurtles?: boolean;
            getOnSale?: boolean;
            getCanBreedStatus?: boolean;
            getOnFarming?: boolean;
            getFarmingRewards?: boolean;
            getAchievements?: boolean;
        },
    ): Promise<ITurtlesDetails[]> => {
        if (!isAddress(address)) {
            return [];
        }
        const {
            getFreeTurtles = true,
            getOnSale = true,
            getOnFarming = true,
            getCanBreedStatus = false,
            getFarmingRewards = false,
            getAchievements = true,
        } = options;
        const [freeTurtles, turtlesOnSale, turtlesOnFarming] = await Promise.all([
            getFreeTurtles ? this.helperService.getNftsOnAddress(address) : [],
            getOnSale ? this.getUsersTurtlesOnSale(address) : [],
            getOnFarming ? this.getTurtlesOnFarming(address, { withRewards: getFarmingRewards }) : [],
        ]);
        let allNfts: any[] = [...freeTurtles, ...turtlesOnSale, ...turtlesOnFarming];
        // NFT list deduplication
        // May occur due to slow cache invalidation
        // Should be removed when cache data normalization is ready
        {
            const set = new Set();
            allNfts = allNfts.filter((nft) => {
                if (nft.issuer !== TURTLES_INCUBATOR_DAPP_ADDRESS && nft.issuer !== TURTLES_BREEDER_DAPP_ADDRESS) {
                    return false;
                }
                if (set.has(nft.assetId)) {
                    return false;
                }
                set.add(nft.assetId);

                return true;
            });
        }

        if (getCanBreedStatus) {
            allNfts = await this.turtleBreedingService.addCanBreed(allNfts);
        }

        if (getAchievements) {
            const turtle = await this.addAchievements(allNfts);
            return turtle.map((nft) => {
                return {
                    ...nft,
                    type: '',
                    id: nft.assetId,
                    owner: '',
                    title: '',
                    onSale: nft.onSale ? nft.onSale : false,
                    isArtefact: false,
                    minSponsoredAssetFee: 0,
                    farmingPower: this.helperService.getTurtleFarmPower(nft.name),
                };
            });
        }

        return allNfts.map((nft) => {
            return {
                ...nft,
                type: '',
                id: nft.assetId,
                owner: '',
                title: '',
                onSale: nft.onSale ? nft.onSale : false,
                isArtefact: false,
                minSponsoredAssetFee: 0,
                achievements: {
                    a: [],
                    n: null,
                },
                farmingPower: this.helperService.getTurtleFarmPower(nft.name),
            };
        });
    };

    // TODO: turtles
    getOneTurtleDetails = async (nftId: string): Promise<ITurtlesDetails> => {
        let _result = await this.assetsService.fetchAssetDetails<ITurtlesDetails>(nftId);
        let duckOwner: string | null = null;

        _result = (await this.turtleBreedingService.addCanBreed([_result]))[0];
        _result = (await this.addAchievements([_result]))[0];
        _result.description = '';
        const [
            // sDucks,
            duckOnAuctionBalance,
            farmingOwner,
        ] = await Promise.all([
            // this.stakedDuckService.fetchDuckOwner(nftId),
            this.auctionService.fetchAssetBalance(nftId),
            this.turtleFarmingService.fetchTurtleOwner(nftId),
        ]);

        // _result.isOnOpensea = !!sDucks;
        _result.onSale = duckOnAuctionBalance > 0;
        _result.farmingPower = this.helperService.getTurtleFarmPower(_result.name);
        if (farmingOwner) {
            const { owner, toClaim, perchColor, farmingParams } = await this.turtleFarmingService.fetchFarmingDetails(
                nftId,
                farmingOwner.value,
            );
            duckOwner = owner;
            _result.owner = owner;
            _result.onFarming = true;
            _result.perchColor = undefined;
            _result.farmingParams = farmingParams;

            _result.toClaim = toClaim;
        } else {
            _result.onFarming = false;
        }

        if (_result.onSale) {
            const auctionDetails = await this.auctionService.fetchLastAuctionDetails(nftId);

            _result = {
                ..._result,
                ...auctionDetails,
            };
        } else {
            _result.owner = duckOwner || (await this.helperService.getNftOwner(nftId));
        }

        const [fullData] = await this.productionService.addRarity([_result]);

        return fullData;
    };
}

export default CommonTurtlesService;
