import React, { FC, useRef } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import useOnEnter from '$/hooks/useOnEnter';

const MaikelDescription: FC = () => {
    const { t } = useTranslation();
    const containerRef = useRef<HTMLDivElement>(null);
    const isVisible = useOnEnter(containerRef, 0.6);

    return (
        <div
            className={`container jackpot-description ${isVisible ? 'jackpot-description_entered' : ''}`}
            ref={containerRef}
        >
            <div className="jackpot-description__red">{t('super_rare.maikel.banner_description_1')}</div>
            <img className="jackpot-description__divider" alt="divider" src="/img/spencerx/divider.svg" />
            <div className="jackpot-description__regular">
                <Trans i18nKey="super_rare.maikel.banner_description_2" />
            </div>
        </div>
    );
};

export default MaikelDescription;
