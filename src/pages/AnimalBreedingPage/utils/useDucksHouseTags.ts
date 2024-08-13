import { getAddress } from '$shared/domain/constants';
import { IDuckDetailsV2 } from '$shared/types/ducks';

const useDucksHouseTags = (params: IDuckDetailsV2): { title: string; value: number } | null => {
    let house: { title: string; value: number } | null = null;
    const megaHouse = getAddress('MEGA_DUCK_HOUSE_DAPP');
    const duckHouse = getAddress('DUCK_HOUSE_DAPP');
    const xmasStable = getAddress('XMAS_STBLE_DAPP');
    const locks = (params as unknown as { locks: Array<{ dApp: string }> }).locks;
    if (locks) {
        for (const lock of locks)
            if (lock.dApp === megaHouse) {
                house = { title: 'MEGA DUCK HOUSE', value: 15 };
            } else if (lock.dApp === duckHouse) {
                house = { title: 'DUCK HOUSE', value: 30 };
            } else if (lock.dApp === xmasStable) {
                house = { title: 'XMAS STABLE', value: 5 };
            }
    }

    return house;
};

export default useDucksHouseTags;
