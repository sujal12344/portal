import { IMAGES_SERVICE_URL } from '$/constants';
import { WEARABLE_ITEM_GROUP } from '$shared/constants';

export const getMutant = (gene: string | undefined, cosmetic?: string[]) => {
    const itemMap = {};
    cosmetic?.forEach((item) => {
        const itemGroup = WEARABLE_ITEM_GROUP[item];
        if (itemGroup == 'HEAD' || itemGroup == 'HELMET' || itemGroup == 'MASK') {
            itemMap['HEAD'] = item;
            return;
        } else {
            itemMap[itemGroup] = item;
        }
    });

    if (gene) {
        const itemsParam = Object.values(itemMap)
            .map((item) => `items=${item}`)
            .join('&');
        return `${IMAGES_SERVICE_URL}/api/images/MTNT-${gene}.svg?${itemsParam}`;
    }
    return undefined;
};

export const getCosmeticImages = (itemName: string) => {
    return `${IMAGES_SERVICE_URL}/api/images/${itemName}.svg`;
};
