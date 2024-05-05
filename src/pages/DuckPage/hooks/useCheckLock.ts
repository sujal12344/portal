import { useParams } from 'react-router-dom';

import { useDuckDetails } from '$/hooks/duck';
import { checkDuckHunt } from '$/utils/ducks';

const useCheckLock = (): boolean => {
    const { nftId } = useParams<{ nftId: string }>();

    const { data: { inWars, isOnOpensea, onFarming, onSale, world } = {} } = useDuckDetails(nftId);

    return inWars || isOnOpensea || onFarming || onSale || checkDuckHunt(world);
};

export default useCheckLock;
