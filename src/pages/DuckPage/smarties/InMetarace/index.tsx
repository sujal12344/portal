import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { ROUTES } from '$/constants';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';

import Statistics from '../../components/Statistics';
import ContentBlock from '../../components/ContentBlock';
import { useMetaraceHandlers, useUnlockData } from './hooks';
import getStatisticsItems from './config';
import st from './InMetarace.module.scss';

interface IProps {
    className?: string;
}

const InMetarace: FC<IProps> = () => {
    const { t } = useTranslation();

    const { canBeUnstaked, unlockTimer } = useUnlockData();
    const { handleUnlock } = useMetaraceHandlers();

    return (
        <div className={st.container}>
            <ContentBlock>
                <Title as="p" size="h3" className={st.title}>
                    {t('duckpage.main_tab.in_metarace.title')}
                </Title>

                <Statistics items={getStatisticsItems({ t, canBeUnstaked, unlockTimer })} />
            </ContentBlock>

            <Button fluid external size="big" className={st.btn} href={ROUTES.METARACE}>
                {t('duckpage.main_tab.in_metarace.play_btn')}
            </Button>

            <Button
                fluid
                disabled={!canBeUnstaked}
                size="big"
                className={st.btn}
                color="darkGray"
                onClick={handleUnlock}
            >
                {t('duckpage.main_tab.in_metarace.unstake_btn')}
            </Button>
        </div>
    );
};

export default InMetarace;
