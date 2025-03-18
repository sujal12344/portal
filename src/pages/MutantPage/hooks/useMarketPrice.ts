import { useParams } from 'react-router-dom';

import useMutantDetails from '$/hooks/mutant/useMutantDetailsV2';
import { getGenes } from '$/utils/ducks';

import useMutantMarketPrice from './useMutantMarketPrice';

const useMarketPrice = (): number => {
    const { nftId } = useParams<{ nftId: string }>();

    const { data: { farmingPower = 0, canBreed = false, name = '' } = {} } = useMutantDetails(nftId || '');

    const { data = { marketPrice: 0 } } = useMutantMarketPrice({
        canBreed,
        genes: getGenes(name),
        hasAchievements: false,
        nftId: nftId || '',
        rarity: farmingPower,
    });

    return data.marketPrice;
};

export default useMarketPrice;
