export type WarsArtefactLevels = Record<artefactId, { invested: number; level: number }>;

export type WarsArtefactDetails = {
    id: itemId;
    status: 'FREE' | 'OCCUPIED';
    type: 'mantle';
    invested: number;
    level: number;
};

export type IMantleDetails = {
    assetId: string;
    excluded: boolean;
    blacklisted: boolean;
    level: number;
    type: 'MANTLE'; // maybe unnecessary
    owner: string;
    eggInvested: number;
    nftAssetId: string;
    status: string;
};

export interface IInGameNumbersData {
    EGGToUsdtRate: string;
    collectiveFarmsInvestors: string;
    monthlySales: string;
    playersCount: string;
    pvpCount: string;
}

export interface IInGameNumbers {
    title: string;
    description: string;
    imgSrc?: string;
    subTitle?: string;
}
