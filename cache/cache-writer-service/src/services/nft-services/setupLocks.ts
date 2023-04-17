import nftsRepository from '../../repositories/nfts';
import { nftsBlockchainCursor } from '../locator';

const setupLocks = async ({ currentHeight }: { currentHeight: number }) => {
    const temporaryLockedNfts = await nftsRepository.getTemporaryLocked();

    for (const lockedNft of temporaryLockedNfts) {
        if (lockedNft.unlockedTill && lockedNft.unlockedTill <= currentHeight) {
            await nftsRepository.removeLock(lockedNft);
        } else {
            if (lockedNft.unlockedTill) {
                nftsBlockchainCursor.on(lockedNft.unlockedTill, async () => {
                    await nftsRepository.removeLock(lockedNft);
                });
            }
        }
    }
};

export default setupLocks;
