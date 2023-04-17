import React from 'react';
import { useTranslation } from 'react-i18next';

import ducklingImg from '$/assets/svg/ducks/duckling-with-bg.svg';
import ExternalLink from '$/components/common/ExternalLink';

import BuyDuckling from './components/BuyDuckling';
import st from './HatchDucklingPage.module.scss';

const HatchDucklingPage = (): JSX.Element => {
    const { t } = useTranslation();

    return (
        <div className={st.layout}>
            <div className={st.content}>
                <div className={st.block}>
                    <ol className={st.list}>
                        <li className={st.item}>{t('hatch_duckling.steps.0')}</li>
                        <li className={st.item}>{t('hatch_duckling.steps.2')}</li>
                    </ol>

                    <ExternalLink className={st.link} href={t('guide.grow_link')}>
                        {t('hatch_duckling.full_guide')}
                    </ExternalLink>
                </div>

                <BuyDuckling />
            </div>

            <div className={st.duckling}>
                <img src={ducklingImg} alt="new duckling" />
            </div>
        </div>
    );
};

export default HatchDucklingPage;
