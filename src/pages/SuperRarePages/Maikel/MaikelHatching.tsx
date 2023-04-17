import React, { FC, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import useOnEnter from '$/hooks/useOnEnter';

const MaikelHatching: FC = () => {
    const { t } = useTranslation();
    const containerRef = useRef<HTMLDivElement>(null);
    const isVisible = useOnEnter(containerRef, 2);

    return (
        <div
            ref={containerRef}
            className={`jackpot-hatching content-wrapper ${isVisible ? 'jackpot-hatching_entered' : ''}`}
        >
            <div className="container jackpot-hatching__block">
                <div className="jackpot-description__red jackpot-hatching__redBlock container__left">
                    <div className="jackpot-description__red">{t('super_rare.maikel.bottom_text')}</div>
                </div>
            </div>
        </div>
    );
};

export default MaikelHatching;
