const getSeed = (name: string) => {
    if (!process.env[name]) {
        console.error(name, 'was not set');
    }

    return process.env[name] ?? '';
};

const SEED = {
    INCUBATOR: getSeed('INCUBATOR_SEED'),
    SWOP_PROMO: getSeed('SWOP_PROMO_SEED'),
    MASTER_ACCOUNT: getSeed('MASTER_ACCOUNT_SEED'),
    GAME_ACCOUNT: getSeed('GAME_ACCOUNT_SEED'),
    GAME_TRANSFER: getSeed('GAME_TRANSFER_SEED'),
};

export default SEED;
