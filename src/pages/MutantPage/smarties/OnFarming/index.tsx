import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { ROUTES } from '$/constants';
import { useRouteParams } from '$/hooks/react-router';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import useMutantDetails from '$/hooks/mutant/useMutantDetails';

import ContentBlock from '../../../DuckPage/components/ContentBlock';
import { useOwnedByCurrentAddress } from '../../hooks';
import useUnstakeHandler from './hooks/useUnstakeHandler';
import st from './OnFarming.module.scss';
import useClaimHandlers from './hooks/useClaimHandlers';

const farmingData = (typeReward: string, claimed: number, toClaim: number) => {
    const typeRewardData = `Reward Type: ${typeReward}`;
    const claimedData = `Claimed: ${(claimed / 1e8).toFixed(2)}`;
    const toClaimData = `To claim: ${(toClaim / 1e8).toFixed(2)}`;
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

    const { data } = useMutantDetails(nftId);
    const handleUnstake = useUnstakeHandler();
    const handleClaim = useClaimHandlers();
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
                {data.farmingData?.map((item) =>
                    farmingData(item.typeReward, item.claimedData?.claimed || 0, item.toClaim),
                )}
            </ContentBlock>

            {isOwnedByCurrentAddress && (
                <>
                    <Button fluid className={st.btn} size="big" onClick={handleClaim}>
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
