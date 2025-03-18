import { useParams } from 'react-router-dom';

import { useDuckMarketPrice } from '$/hooks/duck';
import { getGenes } from '$/utils/ducks';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';

const useMarketPrice = (): number => {
    const { nftId } = useParams<{ nftId: string }>() || { nftId: '' };
    const validNftId = nftId || '';

    const { data: { achievements = [], rarity = 0, canBreed = false, name = '' } = {} } = useDuckDetailsV2(validNftId);
    const { data = { marketPrice: 0 } } = useDuckMarketPrice({
        canBreed,
        genes: getGenes(name),
        hasAchievements: achievements.length > 0,
        nftId: nftId || '',
        rarity,
    });

    return data.marketPrice;
};

export default useMarketPrice;
