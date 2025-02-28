import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import Button from '$/components/common/Button';
import Title from '$/components/common/Title';
import { ROUTES } from '$/constants';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';
import { useRouteParams } from '$/hooks/react-router';
import { checkTooLittleToClaim, getToClaim } from '$/utils/ducks';

import ContentBlock from '../../components/ContentBlock';
import Statistics from '../../components/Statistics';
import { useOwnedByCurrentAddress } from '../../hooks';
import st from './OnFarmingVegg.module.scss';
import { getStatistics } from './config';
import useClaimHandler from './hooks/useClaimHandlers';

const OnFarmingVegg: FC<{ owner: string }> = ({ owner }) => {
    console.log('OnFarmingVegg triggered ');
    const { nftId } = useRouteParams(ROUTES.DUCK);
    const { t } = useTranslation();

    const { data, data: { veggFarmingParams } = {} } = useDuckDetailsV2(nftId);
    const handleClaim = useClaimHandler();
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(owner);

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
                <Button
                    fluid
                    disabled={checkTooLittleToClaim(getToClaim(veggFarmingParams?.toClaim))}
                    className={st.btn}
                    size="big"
                    onClick={handleClaim}
                >
                    {t('duckpage.main_tab.on_farming.claim_btn_vegg', {
                        value: (getToClaim(veggFarmingParams?.toClaim) / 1e6).toFixed(4),
                    })}
                </Button>
            )}
        </div>
    );
};

export default OnFarmingVegg;
