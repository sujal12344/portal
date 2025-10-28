import { Worlds } from '$shared/enums';

export const isInWars = (world: Worlds): boolean => world === Worlds.Wars;

export const usesMantle = (world: Worlds): boolean => world === Worlds.VeggFarming;
