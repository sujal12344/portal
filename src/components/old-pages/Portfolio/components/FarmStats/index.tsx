/* eslint-disable @typescript-eslint/no-explicit-any */
import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { int } from '$shared/utils';

import Button from '$/components/common/Button';
import MobileScrollerContainer from '$/components/common/MobileScrollerContainer';
import StatsBar from '$/components/common/StatsBar';
import { Tabs } from '$/components/old-pages/Portfolio/misc';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useAuth from '$/hooks/useAuth';
import useFetchAccountBoosters from '$/hooks/users/useFetchAccountBoosters';
import useTurtleFarmingStats from '$/pages/TurtlePage/hooks/useFarmingStats';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';

import BoosterItem from '../BoosterItem';
import FarmStatsItem from '../FarmStatsItem';
import st from './FarmStats.module.scss';
import { getBoosters, getItems } from './config';
import ClaimRewardsButton from './ClaimRewardsButton';

interface IFarmStats {
    loaded: boolean;
    className?: string;
    items: { [index: number]: any[] };
    stats: any;
    activeTab: number;
    address: addressId | null;
    updateAnimals: (address: string) => void;
}

const FarmStats: FC<IFarmStats> = ({ loaded, className, items, stats, activeTab, address, updateAnimals }) => {
    const { data: availableToClaim = int(0) } = useTurtleFarmingStats();
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { authType, userAddress } = useAuth();
    const { t } = useTranslation();
    const { data: accountBoosters } = useFetchAccountBoosters(address || '');

    const onClaim = async () => {
        const { waitForTransaction } = await transactionService.invokeAuthService(
            authService.turtleFarmingClaim,
            authType,
            extraFee,
        );
        await waitForTransaction();
    };

    return (
        <MobileScrollerContainer className={className}>
            <StatsBar className={st.statsBar}>
                {getItems({ loaded, items, stats, activeTab, availableToClaim })
                    .filter(({ isVisible }) => isVisible)
                    .map(({ icon, value, tooltipText, title, tooltipValues }) => (
                        <FarmStatsItem
                            key={title}
                            className={st.icon}
                            icon={icon}
                            value={value}
                            tooltipText={tooltipText}
                            title={title}
                            {...(tooltipValues && { tooltipValues })}
                        />
                    ))}
                {activeTab === Tabs.Turtles && (
                    <Button disabled={availableToClaim === 0} color="yellow" className={st.button} onClick={onClaim}>
                        {t('portfolio.claim_reward_turtle')}
                    </Button>
                )}
                <ClaimRewardsButton
                    items={items}
                    activeTab={activeTab}
                    authType={authType}
                    extraFee={extraFee}
                    className={st.button}
                    updateAnimals={updateAnimals}
                    userAddress={userAddress}
                />
            </StatsBar>
            <StatsBar className={st.boosterBar}>
                {accountBoosters &&
                    getBoosters({ items, activeTab, accountBoosters, loaded })
                        .filter(({ isVisible }) => isVisible)
                        .map(({ icon, tooltipText, title, tooltipValues }) => (
                            <BoosterItem
                                key={title}
                                tooltipText={tooltipText}
                                title={title}
                                icon={icon}
                                {...(tooltipValues && { tooltipValues })}
                            />
                        ))}
            </StatsBar>
        </MobileScrollerContainer>
    );
};

export default FarmStats;
