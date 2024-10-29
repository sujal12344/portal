import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import Button from '$/components/common/Button';
import Title from '$/components/common/Title';
import { ROUTES } from '$/constants';
import { useRouteParams } from '$/hooks/react-router';
import { useTurtleDetailsV2 } from '$/hooks/turtle';

import ContentBlock from '../../../DuckPage/components/ContentBlock';
import Statistics from '../../../DuckPage/components/Statistics';
import { useOwnedByCurrentAddress } from '../../hooks';
import st from './OnFarming.module.scss';
import { getStatistics } from './config';
import useUnstakeHandler from './hooks/useUnstakeHandler';

const OnFarming: FC = () => {
    const { nftId } = useRouteParams(ROUTES.TURTLE);
    const { t } = useTranslation();

    const { data } = useTurtleDetailsV2(nftId);
    const handleUnstake = useUnstakeHandler();

    const isOwnedByCurrentAddress = useOwnedByCurrentAddress();

    if (!data) {
        return null;
    }

    return (
        <div className={st.content}>
            <ContentBlock>
                <Title as="h3" size="h3" className={st.title}>
                    {t('duckpage.main_tab.on_farming.title')}
                </Title>

                <Statistics items={getStatistics({ data, t })} />
            </ContentBlock>

            {isOwnedByCurrentAddress && (
                <Button fluid className={st.btn} color="darkGray" size="big" onClick={handleUnstake}>
                    {t('duckpage.main_tab.on_farming.unstake_btn')}
                </Button>
            )}
        </div>
    );
};

export default OnFarming;
