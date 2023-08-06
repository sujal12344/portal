import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { ROUTES } from '$/constants';
import { useRouteParams } from '$/hooks/react-router';
import { checkTooLittleToClaim, getToClaim } from '$/utils/ducks';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import { useTurtleDetails } from '$/hooks/turtle';

import Statistics from '../../../DuckPage/components/Statistics';
import ContentBlock from '../../../DuckPage/components/ContentBlock';
import { useOwnedByCurrentAddress } from '../../hooks';
import useClaimHandler from './hooks/useClaimHandler';
import useUnstakeHandler from './hooks/useUnstakeHandler';
import { getStatistics } from './config';
import st from './OnFarming.module.scss';

const OnFarming: FC = () => {
    const { nftId } = useRouteParams(ROUTES.TURTLE);
    const { t } = useTranslation();

    const { data, data: { toClaim } = {} } = useTurtleDetails(nftId);
    const handleClaim = useClaimHandler();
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
                <>
                    <Button
                        fluid
                        disabled={checkTooLittleToClaim(getToClaim(toClaim))}
                        className={st.btn}
                        size="big"
                        onClick={handleClaim}
                    >
                        {t('duckpage.main_tab.on_farming.claim_btn', { value: getToClaim(toClaim) })}
                    </Button>

                    <Button fluid className={st.btn} color="darkGray" size="big" onClick={handleUnstake}>
                        {t('duckpage.main_tab.on_farming.unstake_btn')}
                    </Button>
                </>
            )}
        </div>
    );
};

export default OnFarming;
