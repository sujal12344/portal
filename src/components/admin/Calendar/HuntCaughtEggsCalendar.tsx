import dayjs from 'dayjs';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { DATE } from '$/constants';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { AdminHuntCaughtEggsStatsForCalendar, AdminHuntDailyCaughtEggsReward } from '$/types/duck';

import CalendarCells from './CalendarCells';
import CalendarDays from './CalendarDays';
import CalendarFooter from './CalendarFooter';
import CalendarHeader from './CalendarHeader';
import TimezoneInfo from './TimezoneInfo';
import styles from './HuntCaughtEggsCalendar.module.css';

interface Props {
    initialMonth: string;
    caughtEggs: AdminHuntCaughtEggsStatsForCalendar[];
    rewards: AdminHuntDailyCaughtEggsReward[];
    onDayClick: (date: string) => void;
    onMonthChange: (date: string) => void;
}

const Calendar = ({ initialMonth, caughtEggs, onDayClick, onMonthChange, rewards }: Props): JSX.Element => {
    const [currentMonth, setCurrentMonth] = useState(() => new Date(initialMonth));
    const navigate = useNavigate();

    const nextMonth = useEffectiveCallback(() => {
        const nextMonth = dayjs(currentMonth).add(1, 'month');
        setCurrentMonth(nextMonth.toDate());
        const formattedDate = nextMonth.format(DATE);
        onMonthChange(formattedDate);
        navigate(`/admin/hunt/calendar?date=${formattedDate}`);
    });

    const prevMonth = useEffectiveCallback(() => {
        const prevMonth = dayjs(currentMonth).subtract(1, 'month');
        setCurrentMonth(prevMonth.toDate());
        const formattedDate = prevMonth.format(DATE);
        onMonthChange(formattedDate);
        navigate(`/admin/hunt/calendar?date=${formattedDate}`);
    });

    return (
        <>
            <div className={styles.calendar}>
                <CalendarHeader currentMonth={currentMonth} nextMonth={nextMonth} prevMonth={prevMonth} />
                <TimezoneInfo />
                <CalendarDays currentMonth={currentMonth} />
                <CalendarCells
                    currentMonth={currentMonth}
                    caughtEggs={caughtEggs}
                    rewards={rewards}
                    onDayClick={onDayClick}
                />
            </div>
            <CalendarFooter />
        </>
    );
};

export default Calendar;
