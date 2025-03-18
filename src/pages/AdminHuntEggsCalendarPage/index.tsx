import dayjs from 'dayjs';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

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

    const getEggs = useEffectiveCallback((date) => {
        fetchCaughtEggs({
            from: dayjs(date).startOf('month').format(DATE),
            to: dayjs(date).add(1, 'month').format(DATE),
        });
    });

    const getEggReward = useEffectiveCallback((date) => {
        fetchEggReward({
            from: dayjs(date).startOf('month').format(DATE),
            to: dayjs(date).add(1, 'month').format(DATE),
        });
    });

    useEffect(() => {
        getEggs(date);
    }, [getEggs, date]);

    useEffect(() => {
        getEggReward(date);
    }, [getEggReward, date]);

    const onDayClick = useEffectiveCallback((day) => {
        navigate(`/admin/hunt/dashboard?date=${day}`);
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
