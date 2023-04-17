import cn from 'classnames';
import dayjs from 'dayjs';
import { memo } from 'react';

import styles from './HuntCaughtEggsCalendar.module.css';

interface Props {
    currentMonth: Date;
}

const CalendarDays = ({ currentMonth }: Props): JSX.Element => {
    const startDate = dayjs(currentMonth).startOf('week').add(1, 'day');

    return (
        <div className={cn(styles.day, styles.row)}>
            {Array.from({ length: 7 }, (_, i) => (
                <div className={cn(styles.col, styles['col-center'])} key={i}>
                    {startDate.add(i, 'day').format('dddd')}
                </div>
            ))}
        </div>
    );
};

export default memo(CalendarDays);
