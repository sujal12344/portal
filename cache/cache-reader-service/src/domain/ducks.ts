export const calculateRarity = (amountOfDuck: number) => {
    const rarity = (1 / Math.sqrt(amountOfDuck)) * 100;

    return Number.isNaN(rarity) ? 100 : rarity;
};
