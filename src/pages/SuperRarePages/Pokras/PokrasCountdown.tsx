import React, { createRef, FC, useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

import useOnEnter from '$/hooks/useOnEnter';

const PokrasCountdown: FC = () => {
    const [countdown, setCountdown] = useState<string | null>(null);
    useEffect(() => {
        let duration = new Date('2021-10-28T19:00:00.000Z').getTime() - Date.now();
        const intervalId = window.setInterval(() => {
            setCountdown(dayjs.duration(duration).format('DD[d] HH[h] mm[m] ss[sec]'));
            duration -= 1000;
        }, 1000);

        return () => {
            window.clearInterval(intervalId);
        };
    }, []);

    const { t } = useTranslation();
    const containerRef = createRef<HTMLDivElement>();
    const isVisible = useOnEnter(containerRef, 0.6);

    return (
        <div
            className={`jackpot-countdown container ${isVisible ? 'jackpot-countdown_entered' : ''}`}
            ref={containerRef}
        >
            <div className="jackpot-countdown__desc">{t('super_rare.pokras.countdown')}</div>
            <div className="jackpot-countdown__time">{countdown}</div>
        </div>
    );
};

export default PokrasCountdown;
