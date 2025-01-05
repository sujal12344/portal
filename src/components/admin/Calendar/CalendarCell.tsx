/* eslint-disable jsx-a11y/click-events-have-key-events */
import cn from 'classnames';
import dayjs from 'dayjs';
import { memo } from 'react';

import { DECIMAL } from '$shared/constants';

import icoEgg from '$/assets/sprite/egg.svg';
import Icon from '$/components/common/Icon';
import { DATE } from '$/constants';
import { AdminHuntCaughtEggsStatsForCalendar, AdminHuntDailyCaughtEggsReward } from '$/types/duck';

import styles from './HuntCaughtEggsCalendar.module.css';

interface Props {
    currentMonth: Date;
    onDayClick: (date: string) => void;
    cheatsCount?: number;
    cloneDay: dayjs.Dayjs;
    caughtEgg?: AdminHuntCaughtEggsStatsForCalendar;
    reward?: AdminHuntDailyCaughtEggsReward;
    formattedDate: string;
}

const CalendarCell = ({
    cheatsCount = 0,
    cloneDay,
    caughtEgg,
    reward,
    currentMonth,
    onDayClick,
    formattedDate,
}: Props): JSX.Element => {
    const monthStart = dayjs(currentMonth).startOf('month');

    return (
        <div
            role="button"
            tabIndex={0}
            onClick={() => onDayClick(cloneDay.format(DATE))}
            className={cn(
                styles.col,
                styles.cell,
                !cloneDay.isSame(monthStart, 'month') ? styles.disabled : caughtEgg && styles.selected,
                reward?.status && styles[reward.status],
            )}
            key={cloneDay.toDate().getTime()}
        >
            <span className={styles.number}>{formattedDate}</span>
            <span className={styles.bg}>
                <p className={styles.eggs}>
                    {caughtEgg?.count}
                    {!!caughtEgg?.count && <Icon size="small" item={icoEgg} className={cn(styles.ico)} />}
                    {'  '}
                    {!!cheatsCount && `${cheatsCount} 🔒`}
                </p>
                {!!caughtEgg?.reward && (
                    <p className={styles.spice}>
                        {(caughtEgg.reward / DECIMAL.SPICE).toFixed(4)}{' '}
                        <img className={styles.ico} src="/static/img/token/spice.svg" alt="$SPICE" />
                    </p>
                )}
            </span>
        </div>
    );
};

export default memo(CalendarCell);
