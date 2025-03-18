import { useParams } from 'react-router-dom';

import { useTurtleDetailsV2 } from '$/hooks/turtle';
import { getGenes } from '$/utils/ducks';

import useTurtleMarketPrice from './useTurtleMarketPrice';

const useMarketPrice = (): number => {
    const { nftId } = useParams<{ nftId: string }>();

    const { data: { basePower = 0, canBreed = false, name = '' } = {} } = useTurtleDetailsV2(nftId || '');

    const { data = { marketPrice: 0 } } = useTurtleMarketPrice({
        canBreed,
        genes: getGenes(name),
        hasAchievements: false,
        nftId: nftId || '',
        rarity: basePower,
    });

    return data.marketPrice;
};

export default useMarketPrice;
