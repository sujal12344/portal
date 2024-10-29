import { getChangedAsset } from '../../domain/nfts';
import type { AssetStateUpdate } from '../../types';
import removeNft from './removeNft';

const burnNft = async (assetStateUpdate: AssetStateUpdate) => {
    const { assetId } = getChangedAsset(assetStateUpdate);
    await removeNft(assetId);
};

export default burnNft;
