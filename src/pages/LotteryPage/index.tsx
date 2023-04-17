import { FC } from 'react';

import HeaderBlock from './components/HeaderBlock';
import ProgressBlock from './components/ProgressBlock';
import TimeLeftBlock from './components/TimeLeftBlock';
import TicketsBlock from './components/TicketsBlock';
import RulesBlock from './components/RulesBlock';
import useLottery from './useLottery';
import WinnersBlock from './components/WinnersBlock';

const Guide: FC = () => {
    const { totalTickets, endTime, buyTicket, tickets, started, startTime, winners } = useLottery();
    return (
        <>
            <HeaderBlock buttonText={winners ? 'See Results' : 'Buy Raffle Tickets'} />
            <ProgressBlock ticketsCount={totalTickets} />

            {winners ? (
                <WinnersBlock winners={winners} tickets={tickets} />
            ) : (
                <>
                    <TimeLeftBlock target={started ? endTime : startTime} started={started} />
                    <TicketsBlock onBuy={buyTicket} started={started} tickets={tickets} />
                </>
            )}
            <RulesBlock />
        </>
    );
};

export default Guide;
