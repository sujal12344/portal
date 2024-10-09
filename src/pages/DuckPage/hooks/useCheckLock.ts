import { useParams } from 'react-router-dom';

import { useDuckDetails } from '$/hooks/duck';
import { checkDuckHunt } from '$/utils/ducks';

const useCheckLock = (): boolean => {
    const { nftId } = useParams<{ nftId: string }>();

    const { data: { inWars, onFarming, onSale, world } = {} } = useDuckDetails(nftId);

    return inWars || onFarming || onSale || checkDuckHunt(world);
};

export default useCheckLock;
