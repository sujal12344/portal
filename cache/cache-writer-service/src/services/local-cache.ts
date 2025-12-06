import { configService } from '../../../cache-common/ConfigService';
import type { NftName } from '../../../cache-common/types';

import DappModel from '../../../cache-common/models/dapps';
import bullsRepository from '../repositories/bulls';
import caninesRepository from '../repositories/canine';
import ducksRepository from '../repositories/ducks';
import felinesRepository from '../repositories/feline';
import mutantsRepository from '../repositories/mutants';
import nftsRepository from '../repositories/nfts';
import turtlesRepository from '../repositories/turtles';
import IndexedSet from '../structures/IndexedSet';
import { unique } from '../utils/lists';
import { getShareTokensForCF } from './collective-farm-services';
import { fetchCollectiveFarmAddresses } from './node-services';
import eaglesRepository from '../repositories/eagles';

class LocalCache {
    protected _knownAddresses: Record<addressId, addressId>;

    lastIssuedDuckNumber: number = 0;
    lastIssuedTurtleNumber: number = 0;
    lastIssuedMutantNumber: number = 0;
    lastIssuedFelineNumber: number = 0;
    lastIssuedCanineNumber: number = 0;
    lastIssuedEagleNumber: number = 0;
    lastIssuedBullNumber: number = 0;
    collectiveFarmAddresses: addressId[] = [];

    protected indexedNfts = new IndexedSet<{ owner: addressId; name: NftName; assetId: nftId }>();

    collectiveFarmByShareAssetId = new Map<assetId, addressId>();
    dAppsToCache = [
        configService.getValue('DUCK_INCUBATOR_DAPP_ADDRESS'),
        configService.getValue('TURTLES_INCUBATOR_DAPP_ADDRESS'),
        configService.getValue('CANINES_INCUBATOR_DAPP_ADDRESS'),
        configService.getValue('FELINES_INCUBATOR_DAPP_ADDRESS'),
        configService.getValue('EAGLES_INCUBATOR_DAPP_ADDRESS'),
        configService.getValue('BULLS_INCUBATOR_DAPP_ADDRESS'),
        configService.getValue('DUCK_BREEDER_DAPP_ADDRESS'),
        configService.getValue('FELINES_BREEDER_DAPP_ADDRESS'),
        configService.getValue('TURTLES_BREEDER_DAPP_ADDRESS'),
        configService.getValue('CANINES_BREEDER_DAPP_ADDRESS'),
        configService.getValue('FELINES_BREEDER_DAPP_ADDRESS'),
        configService.getValue('MUTANT_BREEDING_DAPP_ADDRESS'),
        configService.getValue('EAGLES_BREEDER_DAPP_ADDRESS'),
        configService.getValue('BULLS_BREEDER_DAPP_ADDRESS'),
        configService.getValue('DUCK_FARMING_DAPP_ADDRESS'),
        configService.getValue('TURTLES_FARMING_DAPP_ADDRESS'),
        configService.getValue('CANINES_FARMING_DAPP_ADDRESS'),
        configService.getValue('FELINES_FARMING_DAPP_ADDRESS'),
        configService.getValue('MUTANT_FARMING_DAPP_ADDRESS'),
        configService.getValue('EAGLES_FARMING_DAPP_ADDRESS'),
        configService.getValue('BULLS_FARMING_DAPP_ADDRESS'),
        configService.getValue('ORACLE_ADDRESS'),
        configService.getValue('LOOT_BOXES_DAPP_ADDRESS'),
        configService.getValue('AUCTION_DAPP_ADDRESS'),
        configService.getValue('COUPONS_DAPP_ADDRESS'),
        configService.getValue('VEGG_FARMING_DAPP_ADDRESS'),
        configService.getValue('REFERRAL_DAPP_ADDRESS'),
        configService.getValue('DUCK_REBIRTH_DAPP_ADDRESS'),
        configService.getValue('TURTLE_REBIRTH_DAPP_ADDRESS'),
        configService.getValue('CANINE_REBIRTH_DAPP_ADDRESS'),
        configService.getValue('FELINE_REBIRTH_DAPP_ADDRESS'),
        configService.getValue('EAGLE_REBIRTH_DAPP_ADDRESS'),
        configService.getValue('BULL_REBIRTH_DAPP_ADDRESS'),
        configService.getValue('BABY_DUCKS_DAPP_ADDRESS'),
        configService.getValue('BREEDING_BABY_DUCKS_DAPP_ADDRESS'),
        configService.getValue('COLLECTIVE_FARMS_MASTER_ADDRESS'),
        //configService.getValue('MARKETPLACE_PROXY_ADDRESS'),
        configService.getValue('MANTLE_DAPP_ADDRESS'),
        configService.getValue('PUZZLE_POOL1'),
        configService.getValue('PUZZLE_POOL2'),
        configService.getValue('NEW_HUNT_DAPP_ADDRESS'),
        configService.getValue('WEARABLES_DAPP_ADDRESS'),
        configService.getValue('ACCOUNT_BOOSTER_DAPP_ADDRESS'),
        configService.getValue('MEGA_DUCK_HOUSE_DAPP_ADDRESS'),
        configService.getValue('DUCK_HOUSE_DAPP_ADDRESS'),
        configService.getValue('XMAS_STBLE_DAPP_ADDRESS'),
        configService.getValue('ROPE_DAPP_ADDRESS'),
        configService.getValue('RENT_DAPP_ADDRESS'),
        configService.getValue('HUNT_MULTIPLIERS_DAPP_ADDRESS'),
        configService.getValue('PETE_DAPP_ADDRESS'),
        configService.getValue('BURN_DAPP_ADDRESS'),
        configService.getValue('BRIDGE_CHAIN_CONTRACT'),
    ];

    issuingDApps = [
        configService.getValue('DUCK_INCUBATOR_DAPP_ADDRESS'),
        configService.getValue('CANINES_INCUBATOR_DAPP_ADDRESS'),
        configService.getValue('FELINES_INCUBATOR_DAPP_ADDRESS'),
        configService.getValue('EAGLES_INCUBATOR_DAPP_ADDRESS'),
        configService.getValue('BULLS_INCUBATOR_DAPP_ADDRESS'),
        configService.getValue('TURTLES_INCUBATOR_DAPP_ADDRESS'),
        configService.getValue('DUCK_BREEDER_DAPP_ADDRESS'),
        configService.getValue('TURTLES_BREEDER_DAPP_ADDRESS'),
        configService.getValue('CANINES_BREEDER_DAPP_ADDRESS'),
        configService.getValue('FELINES_BREEDER_DAPP_ADDRESS'),
        configService.getValue('FELINES_BREEDER_DAPP_ADDRESS'),
        configService.getValue('EAGLES_BREEDER_DAPP_ADDRESS'),
        configService.getValue('BULLS_BREEDER_DAPP_ADDRESS'),
        configService.getValue('BABY_DUCKS_DAPP_ADDRESS'),
        configService.getValue('BREEDING_BABY_DUCKS_DAPP_ADDRESS'),
        configService.getValue('DUCK_REBIRTH_DAPP_ADDRESS'),
        configService.getValue('TURTLE_REBIRTH_DAPP_ADDRESS'),
        configService.getValue('CANINE_REBIRTH_DAPP_ADDRESS'),
        configService.getValue('FELINE_REBIRTH_DAPP_ADDRESS'),
        configService.getValue('EAGLE_REBIRTH_DAPP_ADDRESS'),
        configService.getValue('BULL_REBIRTH_DAPP_ADDRESS'),
        configService.getValue('LOOT_BOXES_DAPP_ADDRESS'),
        configService.getValue('MANTLE_DAPP_ADDRESS'),
        configService.getValue('NEW_HUNT_DAPP_ADDRESS'),
        configService.getValue('PETE_DAPP_ADDRESS'),
        configService.getValue('MUTANT_BREEDING_DAPP_ADDRESS'),
    ];

    stakingDApps = [
        configService.getValue('AUCTION_DAPP_ADDRESS'),
        configService.getValue('DUCK_FARMING_DAPP_ADDRESS'),
        configService.getValue('VEGG_FARMING_DAPP_ADDRESS'),
        configService.getValue('TURTLES_FARMING_DAPP_ADDRESS'),
        configService.getValue('CANINES_FARMING_DAPP_ADDRESS'),
        configService.getValue('FELINES_FARMING_DAPP_ADDRESS'),
        configService.getValue('EAGLES_FARMING_DAPP_ADDRESS'),
        configService.getValue('BULLS_FARMING_DAPP_ADDRESS'),
        configService.getValue('MANTLE_DAPP_ADDRESS'),
        configService.getValue('NEW_HUNT_DAPP_ADDRESS'),
        configService.getValue('WEARABLES_DAPP_ADDRESS'),
        configService.getValue('ACCOUNT_BOOSTER_DAPP_ADDRESS'),
        configService.getValue('MEGA_DUCK_HOUSE_DAPP_ADDRESS'),
        configService.getValue('DUCK_HOUSE_DAPP_ADDRESS'),
        configService.getValue('XMAS_STBLE_DAPP_ADDRESS'),
        configService.getValue('RENT_DAPP_ADDRESS'),
        configService.getValue('MUTANT_FARMING_DAPP_ADDRESS'),
    ];

    async init() {
        const [
            lastIssuedDuckNumber,
            lastIssuedTurtleNumber,
            lastIssuedCanineNumber,
            lastIssuedFelineNumber,
            lastIssuedMutantNumber,
            lastIssuedEagleNumber,
            lastIssuedBullNumber,
        ] = await Promise.all([
            ducksRepository.getLastIssuedNumber(),
            turtlesRepository.getLastIssuedNumber(),
            caninesRepository.getLastIssuedNumber(),
            felinesRepository.getLastIssuedNumber(),
            mutantsRepository.getLastIssuedNumber(),
            eaglesRepository.getLastIssuedNumber(),
            bullsRepository.getLastIssuedNumber(),
        ]);

        this.lastIssuedDuckNumber = lastIssuedDuckNumber;
        this.lastIssuedTurtleNumber = lastIssuedTurtleNumber;
        this.lastIssuedCanineNumber = lastIssuedCanineNumber;
        this.lastIssuedFelineNumber = lastIssuedFelineNumber;
        this.lastIssuedMutantNumber = lastIssuedMutantNumber;
        this.lastIssuedEagleNumber = lastIssuedEagleNumber;
        this.lastIssuedBullNumber = lastIssuedBullNumber;
    }

    async setup(): Promise<void> {
        const [dapps, collectiveFarmAddresses, nftCache] = await Promise.all([
            DappModel.find({}).lean(),
            fetchCollectiveFarmAddresses(),
            nftsRepository.getForCache(),
        ]);
        this.dAppsToCache = unique([...this.dAppsToCache, ...dapps.map(({ address }) => address)]);
        this.issuingDApps = unique([
            ...this.issuingDApps,
            ...dapps.filter(({ issuer }) => issuer).map(({ address }) => address),
        ]);
        this.stakingDApps = unique([
            ...this.stakingDApps,
            ...dapps.filter(({ locker }) => locker).map(({ address }) => address),
        ]);
        this.collectiveFarmAddresses = collectiveFarmAddresses;

        const [
            tokens,
            lastIssuedDuckNumber,
            lastIssuedTurtleNumber,
            lastIssuedCanineNumber,
            lastIssuedFelineNumber,
            lastIssuedMutantNumber,
            lastIssuedEagleNumber,
            lastIssuedBullNumber,
        ] = await Promise.all([
            getShareTokensForCF(collectiveFarmAddresses),
            ducksRepository.getLastIssuedNumber(),
            turtlesRepository.getLastIssuedNumber(),
            caninesRepository.getLastIssuedNumber(),
            felinesRepository.getLastIssuedNumber(),
            mutantsRepository.getLastIssuedNumber(),
            eaglesRepository.getLastIssuedNumber(),
            bullsRepository.getLastIssuedNumber(),
        ]);
        this.lastIssuedDuckNumber = lastIssuedDuckNumber;
        this.lastIssuedTurtleNumber = lastIssuedTurtleNumber;
        this.lastIssuedCanineNumber = lastIssuedCanineNumber;
        this.lastIssuedFelineNumber = lastIssuedFelineNumber;
        this.lastIssuedMutantNumber = lastIssuedMutantNumber;
        this.lastIssuedEagleNumber = lastIssuedEagleNumber;
        this.lastIssuedBullNumber = lastIssuedBullNumber;
        tokens.forEach((collectiveFarm, tokenId) => this.collectiveFarmByShareAssetId.set(tokenId, collectiveFarm));
        nftCache.forEach((nft) => this.indexedNfts.add(nft));
    }

    get knownAddresses(): Record<string, string> {
        if (!this._knownAddresses) {
            this._knownAddresses = [...this.dAppsToCache, ...this.collectiveFarmAddresses].reduce(
                (res, address) => ({ ...res, [address]: address }),
                {},
            );
        }

        return this._knownAddresses;
    }

    isKnownNft = (assetId: nftId): boolean => {
        return this.indexedNfts.has({ assetId });
    };

    getNftNameByAssetId = (assetId: assetId): NftName | undefined => {
        const [entry] = this.indexedNfts.get({ assetId }) ?? [];

        return entry?.name;
    };

    getNftByName = (name: NftName, owner: addressId): nftId | undefined => {
        const [entry] = this.indexedNfts.get({ owner, name }) ?? [];

        return entry?.assetId;
    };

    saveNft(assetId: nftId, owner: addressId, name: NftName): void {
        this.indexedNfts.add({ assetId, name, owner });
    }

    removeNft(assetId: nftId): void {
        setTimeout(() => {
            this.indexedNfts.delete({ assetId });
        }, 500);
    }

    transferNft(assetId: nftId, newOwner: addressId): void {
        const [entry] = this.indexedNfts.get({ assetId }) ?? [];
        this.indexedNfts.delete({ assetId });
        this.indexedNfts.add({ ...entry, owner: newOwner });
    }

    isIssuingContract(address: string | undefined): boolean {
        return this.issuingDApps.includes(address);
    }

    isStakingContract(address: string | undefined): boolean {
        return this.stakingDApps.includes(address);
    }
}

const localCache = new LocalCache();

export default localCache;
