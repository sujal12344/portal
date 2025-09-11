import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import { memo } from 'react';

import { DATE, SHORT_DAY } from '$/constants';
import { AdminHuntCaughtEggsStatsForCalendar, AdminHuntDailyCaughtEggsReward } from '$/types/duck';
import { formatInCalendarTZ } from '$/utils/timezone';

import CalendarCell from './CalendarCell';
import styles from './HuntCaughtEggsCalendar.module.css';

dayjs.extend(utc);

interface Props {
    currentMonth: Date;
    caughtEggs: AdminHuntCaughtEggsStatsForCalendar[];
    rewards: AdminHuntDailyCaughtEggsReward[];
    onDayClick: (date: string) => void;
}

const CalendarCells = ({ currentMonth, caughtEggs, rewards, onDayClick }: Props): JSX.Element => {
    const getCaughtEggs = (date) => {
        const formattedDate = formatInCalendarTZ(date, 'YYYY-MM-DD');
        return caughtEggs.find((caughtEgg) => {
            const caughtEggDate = formatInCalendarTZ(caughtEgg._id, 'YYYY-MM-DD');
            return caughtEggDate === formattedDate;
        });
    };

    const getReward = (date) => {
        const formattedDate = formatInCalendarTZ(date, 'YYYY-MM-DD');
        return rewards.find((reward) => {
            const rewardDate = formatInCalendarTZ(reward.date, 'YYYY-MM-DD');
            return rewardDate === formattedDate;
        });
    };

    const monthStart = dayjs(currentMonth).startOf('month');
    const monthEnd = dayjs(monthStart).endOf('month');
    const startDate = dayjs(monthStart).startOf('week').add(1, 'day');
    const endDate = dayjs(monthEnd).endOf('week');

    const generateDaysForWeek = (startDay): JSX.Element[] => {
        const days: JSX.Element[] = [];
        let day = startDay;

        for (let i = 0; i < 7; i++) {
            const formattedDate = day.format(SHORT_DAY);
            const caughtEgg = getCaughtEggs(day);
            const reward = getReward(day);
            const cheatsCount = reward?.cheats.length;

            days.push(
                <CalendarCell
                    key={day.format(DATE)}
                    cheatsCount={cheatsCount}
                    caughtEgg={caughtEgg}
                    cloneDay={day}
                    currentMonth={currentMonth}
                    onDayClick={onDayClick}
                    reward={reward}
                    formattedDate={formattedDate}
                />,
            );
            day = day.add(1, 'day');
        }

        return days;
    };

    const rows: JSX.Element[] = [];
    let day = startDate;

    while (day <= endDate) {
        rows.push(
            <div className={styles.row} key={day.toDate().getTime()}>
                {generateDaysForWeek(day)}
            </div>,
        );
        day = day.add(7, 'day');
    }

    return <div className={styles.body}>{rows}</div>;
};

export default memo(CalendarCells);
