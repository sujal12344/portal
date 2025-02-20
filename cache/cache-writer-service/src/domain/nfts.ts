import { configService } from '../../../cache-common/ConfigService';
import { AllNftType } from '../../../cache-common/types';
import type { AssetDetails, AssetStateUpdate, ParsedTransaction } from '../types';

export const getNftType = (name: string, issuer: string) => {
    if (name.startsWith('DUCK-MANTLE')) {
        return 'MANTLE';
    }

    for (const [prefix, value] of Object.entries(AllNftType)) {
        if (name.startsWith(prefix)) {
            return value;
        }
    }

    if (issuer === configService.getValue('PETE_DAPP_ADDRESS')) {
        return 'PETE';
    }
};

export const hasNewAsset = ({ before, after }: AssetStateUpdate) =>
    (before == null &&
        after.nft === true &&
        Object.keys(AllNftType).some((prefix) => after.name.startsWith(`${prefix}-`))) ||
    after.issuer === configService.getValue('PETE_DAPP_ADDRESS');

export const hasAssetBurn = ({ before, after }: AssetStateUpdate) =>
    before?.volume == 1 &&
    after?.volume == 0 &&
    after.nft === true &&
    Object.keys(AllNftType).some((prefix) => after.name.startsWith(`${prefix}-`));

export const getChangedAsset = (assetStateUpdate: AssetStateUpdate): AssetDetails => assetStateUpdate.after;

export const getIssuedAssets = (transaction: ParsedTransaction) => {
    return transaction.stateUpdates.assets.filter(hasNewAsset).map(getChangedAsset);
};
