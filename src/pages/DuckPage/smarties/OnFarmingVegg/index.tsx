import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import Button from '$/components/common/Button';
import Title from '$/components/common/Title';
import { useRouteParams } from '$/hooks/react-router';
import { checkTooLittleToClaim, getToClaim } from '$/utils/ducks';

import ContentBlock from '../../components/ContentBlock';
import Statistics from '../../components/Statistics';
import { useOwnedByCurrentAddress } from '../../hooks';
import st from './OnFarmingVegg.module.scss';
import { getStatistics } from './config';
import useClaimHandler from './hooks/useClaimHandlers';
import MantleBoost from './components/MantleBoost';
import useMantleHandlers from './hooks/useMantleHandlers';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';
import useAuth from '$/hooks/useAuth';
import { useState } from 'react';
import { useEffect } from 'react';
import mantleService from '$/services/api/mantle';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { mantlesQueryKey } from '$/hooks/items/useMantles';
import { couponsQueryKey } from '$/hooks/balances/useCoupons';
import { authTypeSelector } from '$/store/selectors';
import { useSelector } from 'react-redux';
import { useRecoilValue } from 'recoil';
import { duckPageRefetchAtom } from '../../config';

const OnFarmingVegg: FC<{ owner: string }> = ({ owner }) => {
    const { nftId } = useRouteParams();
    const { t } = useTranslation('AnimalPage');
    const { userAddress, authType } = useAuth();
    const authTypeFromSelector = useSelector(authTypeSelector);
    const invalidateQueryCache = useInvalidateQueryCache(couponsQueryKey(userAddress), mantlesQueryKey(userAddress));
    const refetchTimestamp = useRecoilValue(duckPageRefetchAtom);

    const { data, data: { veggFarmingParams } = {} } = useDuckDetailsV2(nftId, refetchTimestamp);

    const [mantleDetails, setMantleDetails] = useState<{
        hasMantle: boolean;
        mantleId?: string;
        level?: number;
        boost?: number;
        eggInvested?: number;
    }>({ hasMantle: false });
    const [isCheckingMantle, setIsCheckingMantle] = useState(false);

    useEffect(() => {
        const fetchMantleDetails = async () => {
            if (!nftId) return;

            setIsCheckingMantle(true);
            try {
                const result = await mantleService.getDuckMantleDetails(nftId);
                setMantleDetails(result);
            } catch (error) {
                setMantleDetails({ hasMantle: false });
            } finally {
                setIsCheckingMantle(false);
            }
        };

        fetchMantleDetails();
    }, [nftId, refetchTimestamp]);

    const handleMantleUpgraded = () => {
        // Refetch mantle details after upgrade
        if (nftId) {
            setIsCheckingMantle(true);
            mantleService
                .getDuckMantleDetails(nftId)
                .then((result) => setMantleDetails(result))
                .catch(() => setMantleDetails({ hasMantle: false }))
                .finally(() => setIsCheckingMantle(false));
        }
        // Invalidate cache
        invalidateQueryCache();
    };

    const handleClaim = useClaimHandler();
    const { handleOpenMantleSelector } = useMantleHandlers();
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(owner);

    if (!data) {
        return null;
    }

    return (
        <div className={st.content}>
            <ContentBlock>
                <Title as="h3" size="h3" className={st.title}>
                    {t('main_tab.on_farming.title')}
                </Title>

                <Statistics items={getStatistics({ data, t })} />
            </ContentBlock>

            <MantleBoost
                mantleId={mantleDetails.hasMantle ? mantleDetails.mantleId : undefined}
                mantleLevel={mantleDetails.level}
                mantleBoost={mantleDetails.boost}
                baseFarmingPower={data.veggFarmingPower}
                onWearMantle={handleOpenMantleSelector}
                onMantleUpgraded={handleMantleUpgraded}
                isOwner={isOwnedByCurrentAddress}
                isLoadingMantle={isCheckingMantle}
                mantleEggInvested={mantleDetails.eggInvested}
            />

            {isOwnedByCurrentAddress && (
                <>
                    <Button
                        fluid
                        disabled={checkTooLittleToClaim(getToClaim(veggFarmingParams?.toClaim))}
                        className={st.btn}
                        size="big"
                        onClick={handleClaim}
                    >
                        {t('main_tab.on_farming.claim_btn', {
                            value: (getToClaim(veggFarmingParams?.toClaim) / 1e6).toFixed(4),
                            asset: 'vEGG',
                        })}
                    </Button>
                </>
            )}
        </div>
    );
};

export default OnFarmingVegg;
