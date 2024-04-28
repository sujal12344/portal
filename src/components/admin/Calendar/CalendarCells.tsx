/* eslint-disable jsx-a11y/click-events-have-key-events */
import dayjs from 'dayjs';
import { memo } from 'react';

import { DATE, SHORT_DAY } from '$/constants';
import { AdminHuntCaughtEggsStatsForCalendar, AdminHuntDailyCaughtEggsReward } from '$/types/duck';

import styles from './HuntCaughtEggsCalendar.module.css';
import CalendarCell from './CalendarCell';

interface Props {
    currentMonth: Date;
    caughtEggs: AdminHuntCaughtEggsStatsForCalendar[];
    rewards: AdminHuntDailyCaughtEggsReward[];
    onDayClick: (date: string) => void;
}

const CalendarCells = ({ currentMonth, caughtEggs, rewards, onDayClick }: Props): JSX.Element => {
    // eslint-disable-next-line no-underscore-dangle
    const getCaughtEggs = (date) => caughtEggs.find((caughtEgg) => date.isSame(caughtEgg._id, 'day'));
    const getReward = (date) => rewards.find((reward) => date.isSame(reward.date, 'day'));

    const monthStart = dayjs(currentMonth).startOf('month');
    const monthEnd = dayjs(monthStart).endOf('month');
    const startDate = dayjs(monthStart).startOf('week').add(1, 'day');
    const endDate = dayjs(monthEnd).endOf('week');

    const rows = [] as JSX.Element[];

    let days = [] as JSX.Element[];
    let day = startDate;
    let formattedDate = '';

    while (day <= endDate) {
        for (let i = 0; i < 7; i++) {
            formattedDate = day.format(SHORT_DAY);
            const cloneDay = day;
            const caughtEgg = getCaughtEggs(day);

            const reward = getReward(day);

            const cheatsCount = reward?.cheats.length;

            days.push(
                <CalendarCell
                    key={day.format(DATE)}
                    cheatsCount={cheatsCount}
                    caughtEgg={caughtEgg}
                    cloneDay={cloneDay}
                    currentMonth={currentMonth}
                    onDayClick={onDayClick}
                    reward={reward}
                    formattedDate={formattedDate}
                />,
            );
            day = day.add(1, 'day');
        }
        rows.push(
            <div className={styles.row} key={day.toDate().getTime()}>
                {days}
            </div>,
        );
        days = [];
    }

    return <div className={styles.body}>{rows}</div>;
};

export default memo(CalendarCells);
