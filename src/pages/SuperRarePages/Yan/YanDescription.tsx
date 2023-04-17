import React, { createRef, FC } from 'react';
import { useTranslation } from 'react-i18next';

import useOnEnter from '$/hooks/useOnEnter';

const YanDescription: FC = () => {
    const containerRef = createRef<HTMLDivElement>();
    const isVisible = useOnEnter(containerRef, 0.6);
    const { t } = useTranslation();
    return (
        <div
            className={`container jackpot-description ${isVisible ? 'jackpot-description_entered' : ''}`}
            ref={containerRef}
        >
            <div className="jackpot-description__darkRed">{t('super_rare.yan.banner_description_1')}</div>
            <img className="jackpot-description__divider" alt="divider" src="/img/yan/yan-divider.svg" />
            <div className="jackpot-description__regular">
                <div>{t('super_rare.pokras.banner_description_2_1')}</div>
                <div>{t('super_rare.pokras.banner_description_2_2')}</div>
                <div>{t('super_rare.pokras.banner_description_2_3')}</div>
            </div>
        </div>
    );
};

export default YanDescription;
