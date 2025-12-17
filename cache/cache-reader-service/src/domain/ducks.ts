import type { Internal } from '../types';

export const calculateRarity = (amountOfDuck: number) => {
    if (!amountOfDuck || amountOfDuck === 0) {
        console.warn(`This duck is excluded in the game and it's faulty duck, cannot calculate rarity. returning 0.`);
        return 0;
    }

    const rarity = Math.floor((1 / Math.sqrt(amountOfDuck)) * 100);

    if (!Number.isFinite(rarity) || Number.isNaN(rarity)) {
        console.warn(`Rarity calculation resulted in invalid number for amountOfDuck: ${amountOfDuck}. returning 0.`);
        return 0;
    }

    return Math.max(1, Math.min(100, rarity));
};

export const calculateTurtleFarmingPower = (turtle: Internal.TurtleEntity) => {
    if (!turtle.basePower || turtle.basePower <= 0) {
        console.warn(`Turtle with assetId ${turtle.assetId} has invalid basePower ${turtle.basePower}. returning 0.`);
        return 0;
    }

    const woredItemsBoost = turtle.connections?.reduce((acc, item) => acc + item.boostValue, 0) || 0;
    const specialFPBonus =
        turtle.connections?.filter((connection) => connection.item.name.includes('ART-EAST')).length >= 5 ? 1000 : 0;

    return turtle.basePower * (1 + (woredItemsBoost + specialFPBonus) / 1000);
};
