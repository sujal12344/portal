import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { WithHuntParams } from '$shared/types';
import { WithRentalParams } from '$shared/types/hunt';

import { checkTooLittleToClaim, getToClaim } from '$/utils/ducks';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';

import Statistics from '../../components/Statistics';
import ContentBlock from '../../components/ContentBlock';
import { useOwnedByCurrentAddress } from '../../hooks';
import useClaimHandler from './hooks/useClaimHandlers';
import st from './OnFarming.module.scss';
import { getStatistics } from './config';
import useUnstakeHandler from './hooks/useUnstakeHandler';
import { IDuckDetailsLocked, IDuckDetailsV2 } from '../../../../../shared/types/ducks';

export interface IProps {
    data?: IDuckDetailsV2 & WithHuntParams & WithRentalParams & IDuckDetailsLocked;
    toClaim?: number;
    owner: string;
}
const OnFarming: FC<IProps> = ({ data, toClaim, owner }) => {
    // const { nftId } = useRouteParams(ROUTES.DUCK);
    const { t } = useTranslation();

    const handleClaim = useClaimHandler();
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(owner);
    const handleUnstake = useUnstakeHandler();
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
                        {t('duckpage.main_tab.on_farming.claim_btn', {
                            value: (getToClaim(toClaim) / 1e6).toFixed(4),
                        })}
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
