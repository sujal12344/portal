import { configService } from '../../../../cache-common/ConfigService';

import { REGEXP } from '../../constants';
import { getKeyPart } from '../../domain/filters';
import { processUpdates } from '../../domain/updates';
import itemsRepository from '../../repositories/items';
import onboardingRepository from '../../repositories/onboarding';
import DucklingsProcessor from '../../services/ducklings/DucklingsProcessor';
import { setDirectMarket, setPerchByColor } from '../../services/items-services';
import type { ParsedTransaction } from '../../types';

const COUPONS_DAPP_ADDRESS = configService.getValue('COUPONS_DAPP_ADDRESS');
const MANTLE_DAPP_ADDRESS = configService.getValue('MANTLE_DAPP_ADDRESS');
const LOOT_BOXES_DAPP_ADDRESS = configService.getValue('LOOT_BOXES_DAPP_ADDRESS');
const DUCK_FARMING_DAPP_ADDRESS = configService.getValue('DUCK_FARMING_DAPP_ADDRESS');

const getDirectMarketItemKey = ({ key }: { key: string }): string => {
    const match = key.match(/direct_cosmetic_([A-Z0-9-_]*[A-Z0-9])_?(.*)/);
    if (match == null) {
        return '';
    }
    const [, itemType] = match;
    return itemType;
};

const ducklingsProcessor = DucklingsProcessor.getInstance();

const processPerchesData = async (transaction: ParsedTransaction, DAPP: string) => {
    await processUpdates(
        transaction,
        [DAPP],
        {
            R: { regexp: REGEXP.AVAILABLE_PERCHES.R, getKey: getKeyPart(2) },
            G: { regexp: REGEXP.AVAILABLE_PERCHES.G, getKey: getKeyPart(2) },
            B: { regexp: REGEXP.AVAILABLE_PERCHES.B, getKey: getKeyPart(2) },
            Y: { regexp: REGEXP.AVAILABLE_PERCHES.Y, getKey: getKeyPart(2) },
        },
        setPerchByColor,
    );
};

const processMantlesData = async (transaction: ParsedTransaction) => {
    await processUpdates(
        transaction,
        [MANTLE_DAPP_ADDRESS],
        {
            level: { regexp: REGEXP.MANTLE.LEVEL, getKey: getKeyPart(2) },
            status: { regexp: REGEXP.MANTLE.STATUS, getKey: getKeyPart(6) },
            owner: { regexp: REGEXP.MANTLE.OWNER, getKey: getKeyPart(4) },
            nft: { regexp: REGEXP.MANTLE.NFT, getKey: getKeyPart(2) },
            nftStatus: { regexp: REGEXP.MANTLE.NFT_STATUS, getKey: getKeyPart(4) },
            eggInvested: { regexp: REGEXP.MANTLE.EGG_INVESTED, getKey: getKeyPart(4) },
        },
        itemsRepository.upsertMantleProps,
    );
};

const processOnboardingData = async (transaction: ParsedTransaction) => {
    await processUpdates(
        transaction,
        [COUPONS_DAPP_ADDRESS],
        {
            firstQuest: { regexp: REGEXP.ONBOARDING.FIRST_QUEST, getKey: getKeyPart(2) },
            secondQuest: { regexp: REGEXP.ONBOARDING.SECOND_QUEST, getKey: getKeyPart(2) },
            thirdQuest: { regexp: REGEXP.ONBOARDING.THIRD_QUEST, getKey: getKeyPart(2) },
        },
        onboardingRepository.upsertUser,
    );
};

const processDirectMarketData = async (transaction: ParsedTransaction) => {
    await processUpdates(
        transaction,
        [LOOT_BOXES_DAPP_ADDRESS],
        {
            basePrice: { regexp: REGEXP.DIRECT_MARKET.BASE_PRICE, getKey: getDirectMarketItemKey },
            maxQuantity: { regexp: REGEXP.DIRECT_MARKET.MAX_QUANTITY, getKey: getDirectMarketItemKey },
            onSale: { regexp: REGEXP.DIRECT_MARKET.SALE, getKey: getDirectMarketItemKey },
            priceAsset: { regexp: REGEXP.DIRECT_MARKET.PRICE_ASSET, getKey: getDirectMarketItemKey },
            growPercentage: { regexp: REGEXP.DIRECT_MARKET.GROW_PERCENTAGE, getKey: getDirectMarketItemKey },
            soldQuantity: { regexp: REGEXP.DIRECT_MARKET.SOLD, getKey: getDirectMarketItemKey },
            lastPrice: { regexp: REGEXP.DIRECT_MARKET.LAST_PRICE, getKey: getDirectMarketItemKey },
        },
        setDirectMarket,
    );
};

const processTransactionData = async (transactions: ParsedTransaction[]) => {
    for (const transaction of transactions) {
        await Promise.all([
            ducklingsProcessor.processDucklingProps(transaction),
            processMantlesData(transaction),
            processDirectMarketData(transaction),
            processPerchesData(transaction, DUCK_FARMING_DAPP_ADDRESS),
            processOnboardingData(transaction),
        ]);
    }
};

export default processTransactionData;
