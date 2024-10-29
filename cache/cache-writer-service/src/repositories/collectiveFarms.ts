import { CollectiveFarmsModel, OneContractStateKeyModel } from '../../../cache-common/models';
import type { IOneContractStateKey } from '../../../cache-common/types';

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
            locked_investments: boolean;
            totalLiquidity: number;
            eggBalance: number;
            distribution: Record<string, number>;
            shareAssetId: string;
            participants: number;
            wavesBalance: number;
        },
    ) => {
        await CollectiveFarmsModel.updateOne({ contract: collectiveFarmAddress }, { $set: shareAssetDetails }).exec();
    },
};

export default collectiveFarmsRepository;
