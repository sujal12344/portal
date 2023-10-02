export interface IFarm {
    title: string;
    description: string;
    imageUrl: string;
    cover: string;
    address: string;
    contract: string;
    shareTokenId: string; // legacy
    shareAssetId: string;
    threshold: number;
    socials: Array<{ slug: string; link: string }>;
    fee: number;
    totalLiquidity: number;
    participants: number;
    distribution: Record<string, number>;
    eggBalance: number;
    wavesBalance: number;
    locked_investments: boolean;
}
