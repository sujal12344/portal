import { FC, memo } from 'react';

import st from './TicketsBlock.module.css';
import lottery from '../../img/lottery.svg';

const Lottery: FC = () => (
    <div>
        <div>
            <img className={st.lottery} src={lottery} alt="raffle" />
        </div>
        <p className={st.price}>One ticket costs 1 USDT</p>
    </div>
);

export default memo(Lottery);
