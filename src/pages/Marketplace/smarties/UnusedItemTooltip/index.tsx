import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { IDuckStrategy } from '$shared/types';

import imgPerch from '$/assets/svg/perch.svg';
import imgSuit from '$/assets/svg/suit.svg';
import imgGlasses from '$/assets/svg/optic-glasses.svg';
import Tooltip from '$/components/common/Tooltip';

import { useFilters } from '../../hooks';
import { EStrategies } from '../../types';
import st from './UnusedItemTooltip.module.scss';

const UnusedItemTooltip: FC<IDuckStrategy> = (strategy) => {
    const { farming: { userHasCurrentColorPerch } = {}, metaRace: { userHasSuit } = {} } = strategy;

    const { t } = useTranslation();

    const { currentParam } = useFilters('strategy');

    if (currentParam === EStrategies.FARMING && userHasCurrentColorPerch) {
        return (
            <Tooltip
                className={st.imgContainer}
                containerClassName={st.tooltip}
                position="top"
                target={<img src={imgPerch} alt="Perch" className={st.img} />}
            >
                {t('marketplace.card_button.farming.unused_perch')}
            </Tooltip>
        );
    }

    if (currentParam === EStrategies.METARACE && userHasSuit) {
        return (
            <Tooltip
                className={st.imgContainer}
                containerClassName={st.tooltip}
                position="top"
                target={<img src={imgSuit} alt="Suit" className={st.img} />}
            >
                {t('marketplace.card_button.farming.unused_suit')}
            </Tooltip>
        );
    }

    if (currentParam === EStrategies.DUCK_HUNT) {
        return (
            <Tooltip
                className={st.imgContainer}
                containerClassName={st.tooltip}
                position="top"
                target={<img src={imgGlasses} alt="Glasses" className={st.img} />}
            >
                {t('marketplace.card_button.farming.glasses')}
            </Tooltip>
        );
    }

    return null;
};

export default UnusedItemTooltip;
