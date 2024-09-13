import { useParams } from 'react-router-dom';

import { useDuckDetails, useDuckMarketPrice } from '$/hooks/duck';
import { getGenes } from '$/utils/ducks';

const useMarketPrice = (): number => {
    const { nftId } = useParams<{ nftId: string }>();

    const { data: { achievements = { a: [] }, rarity = 0, canBreed = false, name = '' } = {} } = useDuckDetails(nftId);

    const { data = { marketPrice: 0 } } = useDuckMarketPrice({
        canBreed,
        genes: getGenes(name),
        hasAchievements: achievements.a.length > 0,
        nftId,
        rarity,
    });

    return data.marketPrice;
};

export default useMarketPrice;
