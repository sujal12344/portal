import { useParams } from 'react-router-dom';

import { getGenes } from '$/utils/ducks';
import { useTurtleDetails } from '$/hooks/turtle';

import useTurtleMarketPrice from './useTurtleMarketPrice';

const useMarketPrice = (): number => {
    const { nftId } = useParams<{ nftId: string }>();

    const { data: { farmingPower = 0, canBreed = false, name = '' } = {} } = useTurtleDetails(nftId);

    const { data = { marketPrice: 0 } } = useTurtleMarketPrice({
        canBreed,
        genes: getGenes(name),
        hasAchievements: false,
        nftId,
        rarity: farmingPower,
    });

    return data.marketPrice;
};

export default useMarketPrice;
