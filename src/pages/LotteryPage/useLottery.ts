import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import transactionService from '$/services/api/transaction';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { authService } from '$/services/authentication';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import ducksService from '$/services/api/ducks';

import { Winners } from './components/WinnersBlock';

export default function useLottery(): {
    totalTickets: number;
    endTime: number;
    startTime: number;
    buyTicket: (count: number) => void;
    tickets: string[];
    started: boolean;
    winners: Winners | null;
} {
    const { t } = useTranslation();
    const { authType, userAddress } = useAuth();
    const [totalTickets, setTotalTickets] = useState(0);
    const [endTime, setEndTime] = useState(0);
    const [startTime, setStartTime] = useState(0);
    const [tickets, setTickets] = useState([] as string[]);
    const [winners, setWinners] = useState<Winners | null>(null);

    const getData = useEffectiveCallback(async () => {
        const lottery = await ducksService.getLotteryData(userAddress);
        if (lottery) {
            setTotalTickets(lottery.total);
            setEndTime(lottery.endTime);
            setStartTime(lottery.startTime);
            setTickets(lottery.tickets);
            setWinners(lottery.winners);
        }
    });

    useEffect(() => {
        getData();
    }, [getData]);

    const buyTicket = useEffectiveCallback(async (count: number, discount?: number) => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyTicket,
                authType,
                count,
                discount,
            );
            await waitForTransaction();
            getData();
            showSuccessMessage(t, `You have successfully bought ${count} tickets`);
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    const started = startTime < Date.now();

    return {
        totalTickets,
        endTime,
        startTime,
        buyTicket,
        tickets,
        started,
        winners,
    };
}
