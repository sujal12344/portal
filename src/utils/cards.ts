import { ANIMAL_PROPERTIES } from '$shared/constants';
import { AnimalType } from '$shared/types/animals';

import { IMAGES_SERVICE_URL } from '$/constants';

export const getPerchUrl = (color: string): string => `${IMAGES_SERVICE_URL}/api/perches/${color}.svg`;
export const getVPerchUrl = (): string => `${IMAGES_SERVICE_URL}/api/vperches/P.svg`;
export const getBeachUrl = (color: string): string => `${IMAGES_SERVICE_URL}/api/beaches/${color}.svg`;
export const getDockingUrl = (color: string): string => `${IMAGES_SERVICE_URL}/api/dockings/${color}.svg`;
export const getMutariumUrl = (color: string): string => `${IMAGES_SERVICE_URL}/api/mutariums/${color}.svg`;

export const getStakingItemUrl = (color: string, animalType: AnimalType): string => {
    const stakingItem = ANIMAL_PROPERTIES[animalType];
    return `${IMAGES_SERVICE_URL}/api/${stakingItem?.stakingItem}/${color}.svg`;
};
