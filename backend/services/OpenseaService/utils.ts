import type { OpenseaNft } from '$shared/types';

import type { OpenseaMapping } from '../../models/mongo/opensea-mappings/types';

export const toOpenseaNft = (nft: OpenseaMapping): OpenseaNft => ({
    ethTokenId: Number(nft.ethTokenId),
    duckId: nft.duckId,
});
