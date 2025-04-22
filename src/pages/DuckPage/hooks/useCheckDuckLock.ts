import { IDuckDetailsLocked } from '$shared/types/ducks';

const useCheckDuckLock = (data: IDuckDetailsLocked): boolean => {
    // Ensure 'data' is always destructurable
    const { inWars, onFarming, onSale, inHunt } = data;

    return Boolean(inWars || onFarming || onSale || inHunt);
};

export default useCheckDuckLock;
