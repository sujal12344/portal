import { useParams } from 'react-router-dom';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';

const useCheckDuckLock = (): boolean => {
    const { nftId } = useParams<{ nftId: string }>();

    const { data: { inWars, onFarming, onSale, inHunt } = {} } = useDuckDetailsV2(nftId);

    return Boolean(inWars || onFarming || onSale || inHunt);
};

export default useCheckDuckLock;
