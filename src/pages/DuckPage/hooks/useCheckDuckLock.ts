import { useParams } from 'react-router-dom';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';

const useCheckDuckLock = (): boolean => {
    const { nftId } = useParams<{ nftId: string }>();

    // Ensure 'data' is always destructurable
    const { data = {} } = nftId ? useDuckDetailsV2(nftId) : {};
    const { inWars, onFarming, onSale, inHunt } = data as Partial<Record<string, boolean>>;

    return Boolean(inWars || onFarming || onSale || inHunt);
};

export default useCheckDuckLock;
