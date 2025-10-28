import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { IDuckStrategy } from '$shared/types';

import Tooltip from '$/components/common/Tooltip';

import { useFilters } from '../../hooks';
import { EStrategies } from '../../types';
import st from './UnusedItemTooltip.module.scss';

const imgPerch = '/svg/perch.svg';
const imgGlasses = '/svg/optic-glasses.svg';
const UnusedItemTooltip: FC<IDuckStrategy> = (strategy) => {
    const { farming: { userHasCurrentColorPerch } = {}, duckHunt: { userHasAvailableGlasses } = {} } = strategy;

    const { t } = useTranslation('MarketplacePage');

    const { currentParam } = useFilters('strategy');

    if (currentParam === EStrategies.FARMING && userHasCurrentColorPerch) {
        return (
            <Tooltip
                className={st.imgContainer}
                containerClassName={st.tooltip}
                position="top"
                target={<img src={imgPerch} alt="Perch" className={st.img} />}
            >
                {t('card_button.farming.unused_perch')}
            </Tooltip>
        );
    }

    if (currentParam === EStrategies.DUCK_HUNT && userHasAvailableGlasses) {
        return (
            <Tooltip
                className={st.imgContainer}
                containerClassName={st.tooltip}
                position="top"
                target={<img src={imgGlasses} alt="Glasses" className={st.img} />}
            >
                {t('card_button.farming.glasses')}
            </Tooltip>
        );
    }

    return null;
};

export default UnusedItemTooltip;
