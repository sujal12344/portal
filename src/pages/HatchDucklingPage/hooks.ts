import { useEggBalance } from '$/hooks/balances';

interface PageData {
    eggBalance: number;
}

// eslint-disable-next-line import/prefer-default-export
export const usePageData = (): PageData => {
    const { data: eggBalance = 0 } = useEggBalance();

    return { eggBalance };
};
