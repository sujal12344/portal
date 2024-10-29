import { VFC, useEffect } from 'react';
import { useLocation } from 'react-router';
import { useSetRecoilState } from 'recoil';

import Layout from '$/components/duck-hunt/Layout';
import BuyEggPage from '$/pages/BuyEggPage';
import cryptoTabInitialValueAtom from '$/pages/BuyEggPage/state';

import PageHeader from './components/PageHeader';

const DuckHuntGetEgg: VFC = () => {
    const {
        state: { missingEggs },
    } = useLocation<{ missingEggs: number }>();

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

            <BuyEggPage turnOffRouting isHuntDuck />
        </Layout>
    );
};

export default DuckHuntGetEgg;
