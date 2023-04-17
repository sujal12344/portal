import cn from 'classnames';
import { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';

import { MetaverseCard } from '$/components/Cards';

import commonSt from '../../Landing.module.scss';
import st from './PlayAndEarn.module.scss';
import ROUTES from '../../../../constants/routes';

interface Props {
    id: string;
}

const PlayAndEarn = ({ id }, ref): JSX.Element => {
    const { t } = useTranslation();

    return (
        <section id={id} ref={ref} className={cn(commonSt.section, 'ui-section', 'js-snap-section')}>
            <h2 className={commonSt.title}>{t('landing_main.play_and_earn.title')}</h2>

            <p className={cn(commonSt.text, st.text)}>{t('landing_main.play_and_earn.text')}</p>

            <div className={st.cardsList}>
                <MetaverseCard
                    id="landing_main.play_and_earn.items.wars"
                    img="/img/metaverse/cards_wars_img.png"
                    className={st.card}
                    url={ROUTES.FIGHT}
                    buttonType="play"
                    external
                />
                <MetaverseCard
                    id="landing_main.play_and_earn.items.metarace"
                    img="/img/metaverse/metarace_img.png"
                    className={st.card}
                    url={ROUTES.METARACE}
                    buttonType="play"
                    external
                />
            </div>
        </section>
    );
};

export default forwardRef<HTMLDivElement, Props>(PlayAndEarn);
