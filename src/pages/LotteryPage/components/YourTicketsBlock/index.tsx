import { FC, memo, useMemo } from 'react';

import groupTicketsBySequence from './groupTicketsBySequence';
import st from './YourTicketsBlock.module.css';

const YourTicketsBlock: FC<{ tickets?: string[] }> = ({ tickets = [] }) => {
    const groupedTickets = useMemo(() => groupTicketsBySequence(tickets), [tickets]);

    return (
        <>
            {!!tickets.length && (
                <div className={st.yourTickets}>
                    <span className={st.yourTicketsCount}>Your tickets ({tickets.length}):</span>
                    <pre className={st.yourTicketsNumbers}>{groupedTickets.join(',  ')}</pre>
                </div>
            )}
        </>
    );
};

export default memo(YourTicketsBlock);
