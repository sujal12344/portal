import type { IOneContractStateKey } from '../../../cache-common/types';
import { CollectiveFarmsModel, OneContractStateKeyModel } from '../../../cache-common/models';

const collectiveFarmsRepository = {
    getShareTokens: async (collectiveFarmAddresses: string[]): Promise<IOneContractStateKey[]> => {
        return OneContractStateKeyModel.find({
            key: 'SHARE_ASSET_ID',
            contract: { $in: collectiveFarmAddresses },
        }).lean();
    },

    setShareTokenDetails: async (
        collectiveFarmAddress: string,
        shareAssetDetails: {
            totalLiquidity: number;
            participants: number;
            distribution: Record<string, number>;
            shareAssetId: string;
            eggBalance: number;
            wavesBalance: number;
        },
    ) => {
        await CollectiveFarmsModel.updateOne({ contract: collectiveFarmAddress }, { $set: shareAssetDetails }).exec();
    },
};

export default collectiveFarmsRepository;
