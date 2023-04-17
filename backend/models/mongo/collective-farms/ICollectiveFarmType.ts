export interface ICollectiveFarmType {
    title: string;
    description: string;
    imageUrl: string;
    address: string;
    shareTokenId: string;
    threshold: number;
    socials: Array<{ slug: string; link: string }>;
    fee: number;
    totalLiquidity: number;
    eggBalance: number;
    wavesBalance: number;
    participants: number;
    contract: string;
    cover: string;
}
