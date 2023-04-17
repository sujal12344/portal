import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { IDuckStrategy } from '$shared/types';

import imgSpice from '$/assets/svg/spice.svg';
import useHuntTheme from '$/hooks/themes/useHuntTheme';

import st from './CardDuckHunt.module.scss';

interface IProps {
    itemStrategy: IDuckStrategy;
}

const miniGoldenEggImg = '/static/img/hunt/mini-golden-egg.png';
const pumpkinImg = '/static/img/hunt/pumpkin/golden.png';

const SPICE_PRODUCTIVITY_ENABLED = false; // TODO: open after implementing SPICE productivity

const CardDuckHunt: FC<IProps> = ({ itemStrategy }) => {
    const { t } = useTranslation();
    const { value: theme } = useHuntTheme();
    const { estReward = 0, duckHunt: { eggsPerDay: dailyLimit = 0, total: totalCapacity = 0 } = {} } =
        itemStrategy ?? {};

    return (
        <div className={st.duckHunt}>
            {SPICE_PRODUCTIVITY_ENABLED && (
                <div className={st.block}>
                    <div className={st.title}>
                        <span className={st.titleText}>{t('marketplace_rental.card_content.productivity')}</span>
                    </div>
                    <div>
                        ~{Number(estReward).toFixed(0)} <img className={st.img} src={imgSpice} alt="spice" />
                    </div>
                </div>
            )}

            <div className={st.block}>
                <div className={st.title}>
                    <img
                        src={theme === 'halloween' ? pumpkinImg : miniGoldenEggImg}
                        className={st.eggIcon}
                        height={24}
                        alt="gEGGs"
                    />
                    <span className={st.titleText}>{t('marketplace_rental.card_content.daily')}</span>
                </div>
                <div>{dailyLimit}</div>
            </div>

            <div className={st.block}>
                <div className={st.title}>
                    <img
                        src={theme === 'halloween' ? pumpkinImg : miniGoldenEggImg}
                        className={st.eggIcon}
                        height={24}
                        alt="gEGGs"
                    />
                    <span className={st.titleText}>{t('marketplace_rental.card_content.capacity')}</span>
                </div>
                <div>{totalCapacity}</div>
            </div>
        </div>
    );
};

export default CardDuckHunt;
