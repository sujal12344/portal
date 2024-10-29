import directMarketRepository from '../repositories/direct-market';
import itemsRepository from '../repositories/items';

export const setPerchByColor = async (owner: string, record: Record<string, number>) => {
    for (const [color, available] of Object.entries(record)) {
        await itemsRepository.upsertPerchProps({ owner, color, available });
    }
};

export const setDirectMarket = async (
    name: string,
    data: {
        basePrice: number;
        maxQuantity: number;
        onSale: boolean;
        priceAsset: string;
        growPercentage: number;
        soldQuantity: number;
        lastPrice: number;
    },
) => {
    await directMarketRepository.upsertOne({ name, ...data });
};
