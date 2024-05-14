import nftsRepository from '../../repositories/nfts';

const lockNft = async ({
    intoDApp: dApp,
    assetId,
    until: lockedTill = null,
}: {
    intoDApp: string;
    assetId?: string;
    until?: number;
}) => {
    if (!assetId) {
        return;
    }

    await nftsRepository.lock({ assetId, dApp, lockedTill }).catch((e) => {
        // During resync this error can come up many times
        if (e?.message?.includes?.('E11000 duplicate key')) {
            return;
        }
        throw e;
    });
};

export default lockNft;
