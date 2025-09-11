import dayjs from 'dayjs';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatInCalendarTZ } from '$/utils/timezone';

import Calendar from '$/components/admin/Calendar';
import SpiceBalance from '$/components/admin/SpiceBalance';
import { DATE } from '$/constants';
import useAdminSearchParams from '$/hooks/hunt/useAdminSearchParams';
import useCaughtEggsByMonth from '$/hooks/hunt/useCaughtEggsByMonth';
import useHuntEggRewardMonthly from '$/hooks/hunt/useHuntEggRewardMonthly';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import st from './AdminHuntEggsCalendarPage.module.scss';

const AdminHuntEggsCalendarPage = (): JSX.Element => {
    const { mutateAsync: fetchCaughtEggs, data = [] } = useCaughtEggsByMonth();
    const { mutateAsync: fetchEggReward, data: rewards = [] } = useHuntEggRewardMonthly();

    const navigate = useNavigate();
    const { date, setDate } = useAdminSearchParams();

    // Use the calendar's timezone for API requests
    const getEggs = useEffectiveCallback((date) => {
        const fromDate = formatInCalendarTZ(dayjs(date).startOf('month').toDate(), DATE);
        const toDate = formatInCalendarTZ(dayjs(date).add(1, 'month').toDate(), DATE);

        fetchCaughtEggs({
            from: fromDate,
            to: toDate,
        });
    });

    const getEggReward = useEffectiveCallback((date) => {
        const fromDate = formatInCalendarTZ(dayjs(date).startOf('month').toDate(), DATE);
        const toDate = formatInCalendarTZ(dayjs(date).add(1, 'month').toDate(), DATE);

        fetchEggReward({
            from: fromDate,
            to: toDate,
        });
    });

    useEffect(() => {
        getEggs(date);
    }, [getEggs, date]);

    useEffect(() => {
        getEggReward(date);
    }, [getEggReward, date]);

    const onDayClick = useEffectiveCallback((day) => {
        const formattedDate = formatInCalendarTZ(day, DATE);
        navigate(`/admin/hunt/dashboard?date=${formattedDate}`);
    });

    return (
        <div className={st.container}>
            <SpiceBalance />
            <Calendar
                rewards={rewards}
                initialMonth={date}
                caughtEggs={data}
                onDayClick={onDayClick}
                onMonthChange={setDate}
            />
        </div>
    );
};

export default AdminHuntEggsCalendarPage;
