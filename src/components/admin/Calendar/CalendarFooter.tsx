import cn from 'classnames';
import { memo } from 'react';

import styles from './HuntCaughtEggsCalendar.module.css';

const CalendarFooter = (): JSX.Element => (
    <div className={cn(styles.footer)}>
        <div className={cn(styles.status)}>
            <div className={cn(styles.box, styles.initial)} />
            Initial
        </div>
        <div className={cn(styles.status)}>
            <div className={cn(styles.box, styles.pending)} />
            Pending
        </div>
        <div className={cn(styles.status)}>
            <div className={cn(styles.box, styles.submitted)} />
            Submitted
        </div>
        <div className={cn(styles.status)}>
            <div className={cn(styles.box, styles.paying)} />
            Paying
        </div>
        <div className={cn(styles.status)}>
            <div className={cn(styles.box, styles.paid)} /> Paid
        </div>
        <div className={cn(styles.status)}>
            <div className={cn(styles.box, styles.failedToPay)} />
            Failed to Pay
        </div>
    </div>
);

export default memo(CalendarFooter);
