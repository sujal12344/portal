import type { OpenseaNft } from '$shared/types';

import openseaMappingsModel from '../../models/mongo/opensea-mappings';
import { toOpenseaNft } from './utils';

const getAllNfts = async (): Promise<OpenseaNft[]> => {
    const allNft = await openseaMappingsModel.find({}).exec();

    return allNft.map(toOpenseaNft);
};

export default getAllNfts;
