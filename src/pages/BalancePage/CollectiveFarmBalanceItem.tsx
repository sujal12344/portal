import React from 'react';
import { useTranslation } from 'react-i18next';

import type { CollectiveFarmBalance } from '$shared/services/prices-and-balance';

import { getUnstaked } from '$/services/collective-farms';
import { omitZeros, toFixed8 } from '$/utils/formatNumber';

import { ClaimButton, InvestLink, StakeButton, UnlockButton } from './buttons';
import Detail from './Detail';
import BalanceItemTemplate from './BalanceItemTemplate';
import UnlockModal from './UnlockModal';
import StakeModal from './StakeModal';
import CollectiveFarmTag from './CollectiveFarmTag';
import { useIsMobile } from './hooks';
import classes from './BalancePage.module.scss';

interface Props {
    collectiveFarmBalance: CollectiveFarmBalance;
}

const CollectiveFarmBalanceItem = ({ collectiveFarmBalance }: Props): JSX.Element => {
    const {
        claimed = 0,
        staked = 0,
        apy = 0,
        balance = 0,
        contract,
        cover,
        estimatedReward,
        availableToClaim,
        price,
        title,
    } = collectiveFarmBalance;

    const unstaked = getUnstaked(collectiveFarmBalance);

    const { t } = useTranslation();
    const isMobile = useIsMobile();

    const mainControls = (
        <div className={classes.controls}>
            <InvestLink contract={contract} />
        </div>
    );

    return (
        <BalanceItemTemplate
            title={title}
            balance={balance}
            price={price}
            cover={cover}
            mainControls={!isMobile && mainControls}
            tags={<CollectiveFarmTag balance={balance} staked={staked} />}
        >
            <div className={classes.row}>
                <Detail id="staked" title={t('balance.details.staked')} tooltip={t('balance.tooltips.staked')}>
                    {toFixed8(staked)}
                </Detail>

                <Detail id="unstaked" title={t('balance.details.unstaked')} tooltip={t('balance.tooltips.unstaked')}>
                    {toFixed8(unstaked)}
                </Detail>

                {!isMobile && (staked > 0 || unstaked > 0) && (
                    <div className={classes.controls}>
                        {staked > 0 && <UnlockButton contract={contract} />}
                        {unstaked > 0 && <StakeButton contract={contract} />}
                    </div>
                )}
            </div>

            <div className={classes.row}>
                <Detail id="apy" title={t('balance.details.APY')} tooltip={t('balance.tooltips.APY')}>
                    {apy && apy.toFixed(0)}%
                </Detail>

                <Detail
                    withIcon
                    hidden={!estimatedReward}
                    id="estimated"
                    title={t('balance.details.estimated_reward')}
                    tooltip={t('balance.tooltips.estimated')}
                >
                    {toFixed8(estimatedReward)}
                </Detail>
            </div>

            <div className={classes.row}>
                <Detail
                    withIcon
                    id="claimed"
                    title={t('balance.details.claimed')}
                    tooltip={t('balance.tooltips.claimed')}
                >
                    {toFixed8(claimed)}
                </Detail>

                <Detail
                    withIcon
                    id="available"
                    title={t('balance.details.available')}
                    tooltip={t('balance.tooltips.available')}
                >
                    {omitZeros(availableToClaim)}
                </Detail>

                {!isMobile && availableToClaim > 0 && (
                    <div className={classes.controls}>
                        <ClaimButton collectiveFarmBalance={collectiveFarmBalance} />
                    </div>
                )}
            </div>

            {isMobile && (
                <div className={classes.mobileControls}>
                    {availableToClaim > 0 && <ClaimButton collectiveFarmBalance={collectiveFarmBalance} />}
                    {staked > 0 && <UnlockButton contract={contract} />}
                    {unstaked > 0 && <StakeButton contract={contract} />}
                    {mainControls}
                </div>
            )}

            <StakeModal collectiveFarmBalance={collectiveFarmBalance} />
            <UnlockModal collectiveFarmBalance={collectiveFarmBalance} />
        </BalanceItemTemplate>
    );
};

export default CollectiveFarmBalanceItem;
