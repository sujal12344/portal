// Mock import.meta for Jest
Object.defineProperty(globalThis, 'import', {
    value: {
        meta: {
            env: {
                VITE_ENV_TYPE: 'test',
            },
        },
    },
});

// Mock process.env for testing
process.env.NODE_ENV = 'test';
process.env.LOCAL_MONGO = 'true';
process.env.MONGO_URL = 'mongodb://localhost:27017/test';
process.env.INCUBATOR_SEED =
    'cupcake whisper distant keys orange rocket zipper umbrella guitar smile chair balloon purple engine cactus sunlight';
process.env.MASTER_ACCOUNT_SEED =
    'maple tigerbrush envelope tower spoonlight whisper palm hatfield giraffe blanket toaster';
process.env.GAME_ACCOUNT_SEED =
    'lion giraffe quicksilver mountain oak dragon light piano guitar cloud shoes storm jungle snow cloud zebra';
process.env.GAME_TRANSFER_SEED =
    'spoon guitar quicksilver dragon piano giraffe forest cloud shoes mountain snow cloud mirror oak violin zebra';
