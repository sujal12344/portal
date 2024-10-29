import { FC } from 'react';

import { use100RarityEggProduction } from '$/hooks/balances';

import st from './MonetizationContent.module.scss';
import MonetizationItem from './MonetizationItem';
import farmingImg from './assets/farming.svg';
import metaverseImg from './assets/metaverseImg.svg';
import tradeImg from './assets/trade.svg';

const MonetizationContent: FC = () => {
    const eggProduction = use100RarityEggProduction();

    return (
        <div className={st.monetization}>
            <MonetizationItem type="farming" imgSrc={farmingImg} price={eggProduction} />
            <MonetizationItem type="metaverse" imgSrc={metaverseImg} price={10.9} />
            <MonetizationItem type="trade" imgSrc={tradeImg} />
        </div>
    );
};

export default MonetizationContent;
