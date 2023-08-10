import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import useHuntTheme from '$/hooks/themes/useHuntTheme';

import st from './CardDuckH.module.scss';

interface IProps {
    eggsPerDay: number | undefined;
    total: string | undefined;
}
const miniGoldenEggImg = '/static/img/hunt/mini-golden-egg.png';
const pumpkinImg = '/static/img/hunt/pumpkin/golden.png';
const CardDuckH: FC<IProps> = ({ total, eggsPerDay }) => {
    const { t } = useTranslation();
    const { value: theme } = useHuntTheme();

    return (
        <div className={st.duckHunt}>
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
                <div>{eggsPerDay}</div>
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
                <div>{total}</div>
            </div>
        </div>
    );
};

export default CardDuckH;
