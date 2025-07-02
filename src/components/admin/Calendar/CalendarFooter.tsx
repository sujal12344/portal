import { useTranslation } from 'react-i18next';
import cn from 'classnames';
import { memo } from 'react';

import styles from './HuntCaughtEggsCalendar.module.css';

const CalendarFooter = (): JSX.Element => {
    const { t } = useTranslation('AdminPages');

    return (
        <div className={cn(styles.footer)}>
            <div className={cn(styles.status)}>
                <div className={cn(styles.box, styles.initial)} />
                {t('calendar.calendar_footer.initial')}
            </div>
            <div className={cn(styles.status)}>
                <div className={cn(styles.box, styles.pending)} />
                {t('calendar.calendar_footer.pending')}
            </div>
            <div className={cn(styles.status)}>
                <div className={cn(styles.box, styles.submitted)} />
                {t('calendar.calendar_footer.submitted')}
            </div>
            <div className={cn(styles.status)}>
                <div className={cn(styles.box, styles.paying)} />
                {t('calendar.calendar_footer.paying')}
            </div>
            <div className={cn(styles.status)}>
                <div className={cn(styles.box, styles.paid)} />
                {t('calendar.calendar_footer.paid')}
            </div>
            <div className={cn(styles.status)}>
                <div className={cn(styles.box, styles.failedToPay)} />
                {t('calendar.calendar_footer.failed_to_pay')}
            </div>
        </div>
    );
};

export default memo(CalendarFooter);
