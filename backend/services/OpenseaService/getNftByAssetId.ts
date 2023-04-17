import type { OpenseaNft } from '$shared/types';
import { isNotVoid, attempt } from '$shared/utils';

import openseaMappingsModel from '../../models/mongo/opensea-mappings';
import { toOpenseaNft } from './utils';

const getNftByAssetId = async (duckId: duckId): Promise<OpenseaNft | undefined> => {
    const document = await attempt(() => openseaMappingsModel.findOne({ duckId }).exec(), {
        isResultSatisfies: isNotVoid,
        maxAttempts: 3,
        interAttemptsSleepTime: 3000,
    });

    return document ? toOpenseaNft(document) : document;
};

export default getNftByAssetId;
