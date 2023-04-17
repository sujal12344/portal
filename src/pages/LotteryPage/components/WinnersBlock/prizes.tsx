import { PrizeEnum } from '$shared/enums';

import egg from '$/assets/svg/egg.svg';

import genesis from '../../img/genesis.svg';
import obstinate from '../../img/obstinate.svg';
import jackpot from '../../img/jackpot.svg';
import king from '../../img/king.svg';
import st from './WinnersBlock.module.css';

export default [
    {
        id: 100,
        key: PrizeEnum.GENESIS,
        prize: <img src={genesis} alt="genesis" />,
    },
    {
        id: 250,
        key: PrizeEnum['20EGG'],
        prize: (
            <div className={st.eggCount}>
                20 <img className={st.egg} src={egg} alt="egg" />
            </div>
        ),
    },
    {
        id: 500,
        key: PrizeEnum.OBSTI,
        prize: <img src={obstinate} alt="obstinate" />,
    },
    {
        id: 1000,
        key: PrizeEnum.JU,
        prize: <img src={jackpot} alt="jackpot" />,
    },
    {
        id: 2500,
        key: PrizeEnum['30EGG'],
        prize: (
            <div className={st.eggCount}>
                30 <img className={st.egg} src={egg} alt="egg" />
            </div>
        ),
    },
    {
        id: 5000,
        key: PrizeEnum.CUSTOM,
        prize: <img src={king} alt="king" />,
    },
];
