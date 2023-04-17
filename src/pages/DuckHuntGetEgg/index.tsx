import { VFC, useCallback, useEffect } from 'react';
import { useSetRecoilState } from 'recoil';
import { useLocation } from 'react-router';

import cryptoTabInitialValueAtom from '$/pages/BuyEggPage/state';
import BuyEggPage from '$/pages/BuyEggPage';
import Layout from '$/components/duck-hunt/Layout';
import { useEggBalance } from '$/hooks/balances';

import PageHeader from './components/PageHeader';

const DuckHuntGetEgg: VFC = () => {
    const {
        state: { missingEggs },
    } = useLocation<{ missingEggs: number }>();
    const { refetch } = useEggBalance();

    const handleFillingDeposit = useCallback(() => refetch(), [refetch]);

    const setInitialValue = useSetRecoilState(cryptoTabInitialValueAtom);

    useEffect(() => {
        setInitialValue({
            initialExchangeData: {
                cryptoType: 'USDT',
                eggsCount: missingEggs,
                cryptoCount: 0,
                balance: 0,
            },
        });
    }, [missingEggs, setInitialValue]);

    return (
        <Layout withHeader color="black">
            <PageHeader />

            <BuyEggPage turnOffRouting isHuntDuck onFillingDeposit={handleFillingDeposit} />
        </Layout>
    );
};

export default DuckHuntGetEgg;
