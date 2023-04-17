import nftsRepository from '../../repositories/nfts';

const unlockNft = async ({ assetId, dApps, until }: { assetId: string; dApps?: string[]; until?: number }) => {
    await nftsRepository.unlock({ assetId, dApps, until });
};

export default unlockNft;
