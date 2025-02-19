import { IMAGES_SERVICE_URL } from '$/constants';

export const getMutant = (gene: string | undefined, cosmetic?: string[]) => {
    if (gene) {
        const itemsParam = cosmetic?.map((item) => `items=${item}`).join('&');
        return `${IMAGES_SERVICE_URL}/api/images/MTNT-${gene}.svg?${itemsParam}`;
    }
    return undefined;
};

export const getCosmeticImages = (itemName: string) => {
    return `${IMAGES_SERVICE_URL}/api/images/${itemName}.svg`;
};
