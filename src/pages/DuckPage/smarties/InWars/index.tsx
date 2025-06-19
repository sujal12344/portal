import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import Button from '$/components/common/Button';
import Title from '$/components/common/Title';

import ContentBlock from '../../components/ContentBlock';
import st from './InWars.module.scss';
import { useWarsTabHandlers } from './hooks';

const InWars: FC = () => {
    const { t } = useTranslation();

    const { handleUnstake } = useWarsTabHandlers();

    return (
        <div className={st.content}>
            <ContentBlock id="statisticsBlock">
                <Title as="p" size="h3" className={st.title}>
                    {t('duckpage.main_tab.in_wars.title')}
                </Title>

                <h4>Duck Wars no longer available, please unstake your Duck.</h4>
            </ContentBlock>

            <Button fluid size="big" className={st.field} color="darkGray" onClick={handleUnstake}>
                {t('duckpage.main_tab.in_wars.unstake_btn')}
            </Button>
        </div>
    );
};

export default InWars;
