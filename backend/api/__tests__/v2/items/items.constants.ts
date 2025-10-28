export const VALID_ITEM_IDS = {
    ITEM_1: 'GUF42mxgKHacHyA9Ghqbx7kvPm1oyQmGBz89AQgKDbY3',
    ITEM_2: '4YpPZskbkRnSw75HWLq2gizCxpHeUdmnRPZhBruSp5Ni',
    ITEM_3: 'GdD4vRnBFAgK9VqukaCUaHaHdM5t71ZssDv31aWKD9ED',
};

export const INVALID_ITEM_IDS = {
    INVALID: 'invalid-item-id',
};

export const createMockItem = (assetId: string = VALID_ITEM_IDS.ITEM_1) => ({
    assetId,
    name: `Item ${assetId}`,
    description: 'Test item description',
    type: 'consumable',
    rarity: 'common',
    attributes: {
        power: 10,
        durability: 100,
    },
});

export const API_ENDPOINTS = {
    BASE: '/api/v2/items',
    getItemDetails: (assetId: string) => `/api/v2/items/${assetId}`,
};
