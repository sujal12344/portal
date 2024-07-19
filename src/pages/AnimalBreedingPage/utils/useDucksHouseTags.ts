import { getAddress } from '$shared/domain/constants';
import { IDuckDetailsV2 } from '$shared/types/ducks';

const useDucksHouseTags = (params: IDuckDetailsV2): string => {
    let house = '';
    const megaHouse = getAddress('MEGA_DUCK_HOUSE_DAPP');
    const duckHouse = getAddress('DUCK_HOUSE_DAPP');
    const xmasStable = getAddress('XMAS_STBLE_DAPP');
    const locks = (params as unknown as { locks: Array<{ dApp: string }> }).locks;
    if (locks) {
        for (const lock of locks)
            if (lock.dApp === megaHouse) {
                house = 'MEGA DUCK HOUSE';
            } else if (lock.dApp === duckHouse) {
                house = 'DUCK HOUSE';
            } else if (lock.dApp === xmasStable) {
                house = 'XMAS STABLE';
            }
    }

    return house;
};

export default useDucksHouseTags;
