import { Worlds } from '$shared/enums';

export const isInWars = (world: Worlds): boolean => world === Worlds.Wars;
export const isInMetarace = (world: Worlds): boolean => world === Worlds.Metarace;
