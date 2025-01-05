/* eslint-disable jsx-a11y/click-events-have-key-events */
import cn from 'classnames';
import dayjs from 'dayjs';
import { memo } from 'react';

import { MONTH_YEAR } from '$/constants';

import styles from './HuntCaughtEggsCalendar.module.css';

interface Props {
    currentMonth: Date;
    prevMonth: () => void;
    nextMonth: () => void;
}

const CalendarHeader = ({ currentMonth, prevMonth, nextMonth }: Props): JSX.Element => (
    <div className={cn(styles.header, styles.row, styles.middle)}>
        <div className={cn(styles.col, styles['col-start'])}>
            <div role="button" tabIndex={0} className={styles.icon} onClick={prevMonth}>
                ←
            </div>
        </div>
        <div className={cn(styles.col, styles['col-center'])}>
            <span>{dayjs(currentMonth).format(MONTH_YEAR)}</span>
        </div>
        <div role="button" tabIndex={0} className={cn(styles.col, styles['col-end'])} onClick={nextMonth}>
            <div className={styles.icon}>→</div>
        </div>
    </div>
);

export default memo(CalendarHeader);
