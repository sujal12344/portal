import egg from '$/assets/svg/egg.svg';

import genesis from '../../img/genesis.svg';
import obstinate from '../../img/obstinate.svg';
import jackpot from '../../img/jackpot.svg';
import king from '../../img/king.svg';
import lottery from '../../img/lottery.svg';
import st from './ProgressBlock.module.css';

export interface IProgressItem {
    id: number;
    tickets: JSX.Element;
    prize: JSX.Element;
    ticketsClassName?: string;
    prizeClassName?: string;
}

const items: IProgressItem[] = [
    {
        id: 0,
        tickets: <img src={lottery} alt="raffle" />,
        prize: <div className={st.prizes}>Prizes</div>,
        ticketsClassName: st.lottery,
    },
    {
        id: 100,
        tickets: <span>100</span>,
        prize: <img src={genesis} alt="genesis" />,
        prizeClassName: st.genesis,
    },
    {
        id: 250,
        tickets: <span>250</span>,
        prize: (
            <div className={st.eggCount}>
                20 <img className={st.egg} src={egg} alt="egg" />
            </div>
        ),
        prizeClassName: st.eggCountCont,
    },
    {
        id: 500,
        tickets: <span>500</span>,
        prize: <img src={obstinate} alt="obstinate" />,
        prizeClassName: st.obstinate,
    },
    {
        id: 1000,
        tickets: <span>1000</span>,
        prize: <img src={jackpot} alt="jackpot" />,
        prizeClassName: st.jackpot,
    },
    {
        id: 2500,
        tickets: <span>2500</span>,
        prize: (
            <div className={st.eggCount}>
                30 <img className={st.egg} src={egg} alt="egg" />
            </div>
        ),
        prizeClassName: st.eggCountCont,
    },
    {
        id: 5000,
        tickets: <span>5000</span>,
        prize: <img src={king} alt="king" />,
        prizeClassName: st.king,
        ticketsClassName: st.lastTickets,
    },
];

export default items;
