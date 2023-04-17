import React, { createRef, FC, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';

import useOnEnter from '$/hooks/useOnEnter';
import useAppConfig from '$/hooks/useAppConfig';

const MaikelCountdown: FC = () => {
    const { t } = useTranslation();
    const [countdown, setCountdown] = useState<string | null>(null);
    const endDate = useAppConfig('SUPER_RARE', 'MAIKEL', 'AUCTION_END_DATE');
    useEffect(() => {
        let duration = new Date(endDate).getTime() - Date.now();
        const intervalId = window.setInterval(() => {
            setCountdown(dayjs.duration(duration).format('DD[d] HH[h] mm[m] ss[sec]'));
            duration -= 1000;
        }, 1000);

        return () => {
            window.clearInterval(intervalId);
        };
    }, [endDate]);

    const containerRef = createRef<HTMLDivElement>();
    const isVisible = useOnEnter(containerRef, 0.6);

    return (
        <div
            className={`jackpot-countdown container ${isVisible ? 'jackpot-countdown_entered' : ''}`}
            ref={containerRef}
        >
            <div className="jackpot-countdown__desc">{t('super_rare.maikel.countdown')}</div>
            <div className="jackpot-countdown__time">{countdown}</div>
        </div>
    );
};

export default MaikelCountdown;
