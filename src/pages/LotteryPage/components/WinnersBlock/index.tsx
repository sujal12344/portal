import { FC, memo } from 'react';
import cn from 'classnames';

import { PrizeEnum } from '$shared/enums';

import st from './WinnersBlock.module.css';
import YourTicketsBlock from '../YourTicketsBlock';
import prizes from './prizes';

type Winner = {
    addresses: string[];
    tickets: string[];
};

export type Winners = {
    [key in PrizeEnum]: Winner;
};

const WinnersBlock: FC<{ winners: Winners; tickets: string[] }> = ({ winners, tickets }) => (
    <section className={st.background}>
        <div className={st.content}>
            <h2 className={st.title} id="tickets">
                Winners
            </h2>

            <YourTicketsBlock tickets={tickets} />

            <table className={st.table}>
                <thead>
                    <tr className={st.header}>
                        <th className={st.headerCol}>Prize</th>
                        <th className={st.headerCol}>Tickets</th>
                        <th className={st.headerCol}>Winner</th>
                    </tr>
                </thead>
                <tbody>
                    {prizes.map((item) => (
                        <tr className={st.row} key={item.id}>
                            <td className={st.col}>{item.prize}</td>
                            <td className={st.col}>
                                {winners[item.key]?.tickets?.map((ticket) => `Ticket ${ticket}`)?.join(', ')}
                            </td>
                            <td className={cn([st.col, st.addresses])}>
                                {winners[item.key]?.addresses?.map((address) => (
                                    <div key={address}>{address}</div>
                                ))}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </section>
);

export default memo(WinnersBlock);
