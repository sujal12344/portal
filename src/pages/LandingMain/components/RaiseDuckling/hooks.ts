import { useEGGTokenDetailsBalance } from '$/hooks/balances';

const useDollarPrice = (): number => {
    const { data: balance } = useEGGTokenDetailsBalance();

    return balance?.price || 0;
};

export default useDollarPrice;
