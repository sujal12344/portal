import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { MutantAssetsFarmingParams } from '$shared/types/cache-api';

import Button from '$/components/common/Button';
import Title from '$/components/common/Title';
import { ROUTES } from '$/constants';
import useMutantDetailsV2 from '$/hooks/mutant/useMutantDetailsV2';
import { useRouteParams } from '$/hooks/react-router';

import ContentBlock from '../../../DuckPage/components/ContentBlock';
import { useOwnedByCurrentAddress } from '../../hooks';
import st from './OnFarming.module.scss';
import useClaimHandlers from './hooks/useClaimHandlers';
import useUnstakeHandler from './hooks/useUnstakeHandler';

const farmingData = (typeReward: string, claimed: number, toClaim: number) => {
    const typeRewardData = `Reward Type: ${typeReward}`;
    const claimedData = `Claimed: ${typeReward === 'FEED' ? claimed.toFixed(0) : (claimed / 1e8).toFixed(2)}`;
    const toClaimData = `To claim: ${typeReward === 'FEED' ? toClaim.toFixed(0) : (toClaim / 1e8).toFixed(2)}`;
    const join = `${claimedData} | ${toClaimData}`;
    return (
        <div className={st.farm_data}>
            <p className={st.farm_data_item}>{typeRewardData} </p>
            <p className={st.farm_data_item}>{join}</p>
        </div>
    );
};

const OnFarming: FC = () => {
    const { nftId } = useRouteParams(ROUTES.MUTANT);
    const { t } = useTranslation();
    const { data } = useMutantDetailsV2(nftId);
    const handleUnstake = useUnstakeHandler();
    const handleClaim = useClaimHandlers();
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress();
    if (!data) {
        return null;
    }
    const disabled =
        Object.values(data.farmingParams).filter(
            (item) => typeof item === 'object' && 'toClaim' in item && item.toClaim > 0,
        ).length === 0;

    return (
        <div className={st.content}>
            <ContentBlock>
                <Title as="h3" size="h3" className={st.title}>
                    {t('duckpage.main_tab.on_farming.title')}
                </Title>
                {Object.entries(data.farmingParams)?.map((item) => {
                    if (item[0] === 'stakedBefore') return null;
                    const { claimed, toClaim } = item[1] as MutantAssetsFarmingParams;
                    return farmingData(item[0], claimed || 0, toClaim);
                })}
            </ContentBlock>

            {isOwnedByCurrentAddress && (
                <>
                    <Button fluid className={st.btn} size="big" onClick={handleClaim} disabled={disabled}>
                        {t('mutantpage.main_tab.on_farming.claim_btn')}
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
