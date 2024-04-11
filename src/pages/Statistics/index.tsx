import { FC, useState } from 'react';

import Button from '$/components/common/Button';

import Header from './components/Header';
import Statistics from './components/Statistics';
import MarketplaceStatistics from './components/MarketplaceStatistics';
import BurnedEggsStatistics from './components/BurnedEggsStatistics';
import st from './Statistics.module.css';

const Pool: FC = () => {
    const [isNftStatisticOpen, setNft] = useState(false);
    const [isMarketplaceStatisticOpen, setMarketplace] = useState(false);
    const [isBurnedEggsStatisticOpen, setBurnedEggs] = useState(false);

    const relationOpen = {
        NFT: (value: boolean) => {
            setNft(value);
        },
        MARKETPLACE: (value: boolean) => {
            setMarketplace(value);
        },
        BURNED_EGGS: (value: boolean) => {
            setBurnedEggs(value);
        },
    };

    const openOneCloseOthers = (keyName: string) => {
        for (const key of Object.keys(relationOpen)) {
            if (key === keyName) relationOpen[key](true);
            else relationOpen[key](false);
        }
    };

    return (
        <div className={st.pool}>
            <Header />
            <div className={st.headerButton}>
                <Button
                    className={st.button}
                    fluid
                    color="default"
                    onClick={() => openOneCloseOthers('NFT')}
                    disabled={false}
                >
                    Nft
                </Button>
                <Button
                    className={st.button}
                    fluid
                    color="default"
                    onClick={() => openOneCloseOthers('MARKETPLACE')}
                    disabled={false}
                >
                    Marketplace
                </Button>
                <Button
                    className={st.button}
                    fluid
                    color="default"
                    onClick={() => openOneCloseOthers('BURNED_EGGS')}
                    disabled={false}
                >
                    Burned Eggs
                </Button>
            </div>
            {isNftStatisticOpen ? <Statistics /> : <div />}
            {isMarketplaceStatisticOpen ? <MarketplaceStatistics /> : <div />}
            {isBurnedEggsStatisticOpen ? <BurnedEggsStatistics /> : <div />}
        </div>
    );
};

export default Pool;
