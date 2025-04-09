import type { Internal } from '../types';

export const calculateRarity = (amountOfDuck: number) => {
    const rarity = Math.floor((1 / Math.sqrt(amountOfDuck)) * 100);

    return Number.isNaN(rarity) ? 100 : rarity;
};

export const calculateTurtleFarmingPower = (turtle: Internal.TurtleEntity) => {
    const woredItemsBoost = turtle.connections?.reduce((acc, item) => acc + item.boostValue, 0) || 0;
    const specialFPBonus =
        turtle.connections?.filter((connection) => connection.item.name.includes('ART-EAST')).length >= 5 ? 1000 : 0;

    return turtle.basePower * (1 + (woredItemsBoost + specialFPBonus) / 1000);
};
