export const VALID_DUCKLING_IDS = {
    DUCKLING_1: '8TABe7jjKAoLtGXXJAmcspGMXGrp5ENbo82e94DeTvEh',
    DUCKLING_2: '9XNf4m64bxcUP4DL9HuZekSPfx82bAC5xFSHde5JXrVt',
    DUCKLING_3: '2pD9JKRSUJFbPSyNWViUP2CQPVqPsR29Vf8pJKGe5Moy',
};

export const VALID_ADDRESS_IDS = {
    ADDRESS_1: '3NAUueAeaaQ26jRphGw9NLQyo4tbxTKderW',
    EMPTY_ADDRESS: '3Pxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
};

export const INVALID_DUCKLING_IDS = {
    INVALID: 'invalid-duckling-id',
};

export const createMockDuckling = (assetId: string = VALID_DUCKLING_IDS.DUCKLING_1) => ({
    assetId,
    name: `Duckling ${assetId}`,
    generation: 1,
    rarity: 'common',
    attributes: {
        cuteness: 100,
        strength: 50,
    },
    status: 'active',
});

export const createMockFeedResponse = (maxToFeed: number = 5) => ({
    userNonce: 12345,
    signature: 'mock-signature',
    maxToFeed,
});

const BASE_API_PATH = '/api/v2/ducklings';
export const API_ENDPOINTS = {
    BASE: BASE_API_PATH,
    getDucklingDetails: (id: string) => `${BASE_API_PATH}/${id}`,
    getFeedLimit: (address: string) => `${BASE_API_PATH}/feed/${address}`,
    getFaulty: () => `${BASE_API_PATH}/faulty`,
};
