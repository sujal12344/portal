import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { EMetaRaceParams } from '$shared/types/marketplaces';

import icoSpeed from '$/assets/sprite/speed.svg';
import icoWeight from '$/assets/sprite/weight.svg';
import icoControl from '$/assets/sprite/control.svg';
import Icon from '$/components/common/Icon';

import st from './CardMetaRace.module.scss';

const ICONS = {
    [EMetaRaceParams.SPEED]: icoSpeed,
    [EMetaRaceParams.WEIGHT]: icoWeight,
    [EMetaRaceParams.CONTROL]: icoControl,
};

interface IProps {
    params: Record<EMetaRaceParams, number> | undefined;
}

const CardMetaRace: FC<IProps> = ({ params }) => {
    const { t } = useTranslation();

    if (!params) {
        return null;
    }

    return (
        <>
            {Object.entries(params).map(([key, val]) => {
                const value = `${val}%`;

                return (
                    <div key={key} className={st.row}>
                        <span className={st.label}>
                            <Icon item={ICONS[key]} size="small" className={st.icon} />
                            {t(`marketplace.card_content.metarace.${key}`)}
                        </span>

                        <span className={st.valueContainer}>
                            <span className={st.value} style={{ width: value }}>
                                {value}
                            </span>
                        </span>
                    </div>
                );
            })}
        </>
    );
};

export default CardMetaRace;
