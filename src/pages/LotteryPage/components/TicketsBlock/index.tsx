import { FC, memo } from 'react';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import st from './TicketsBlock.module.css';
import Lottery from './Lottery';
import YourTicketsBlock from '../YourTicketsBlock';

const BUY_TICKETS = [
    {
        count: 1,
    },
    {
        count: 2,
    },
    {
        count: 3,
    },
    {
        count: 5,
        discount: 5,
    },
    {
        count: 10,
        discount: 10,
    },
    {
        count: 15,
        discount: 15,
    },
];

const TicketsBlock: FC<{ onBuy: (count: number, discount: number) => void; started: boolean; tickets?: string[] }> = ({
    onBuy,
    started,
    tickets = [],
}) => {
    const buy = useEffectiveCallback((count, discount) => () => {
        onBuy(count, discount);
    });

    return (
        <section className={st.background} id="tickets">
            <div className={st.content}>
                {!!tickets.length && <YourTicketsBlock tickets={tickets} />}
                {started ? (
                    <div className={st.box}>
                        <Lottery />

                        <div className={st.grid}>
                            {BUY_TICKETS.map(({ count, discount }) => (
                                <button type="button" className={st.ticket} key={count} onClick={buy(count, discount)}>
                                    <div>
                                        <div>Buy {count} Ticket</div>
                                    </div>
                                    {discount && <div className={st.discount}>(-{discount}% discount)</div>}
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <Lottery />
                )}
            </div>
        </section>
    );
};

export default memo(TicketsBlock);
