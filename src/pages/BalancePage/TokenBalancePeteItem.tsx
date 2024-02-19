import React from 'react';
import { useTranslation } from 'react-i18next';

import type { Assets } from '$shared/constants';
import { getAssetID } from '$shared/domain/constants';

import { toFixed8 } from '$/utils/formatNumber';
import { usePeteClaimStakedToken, usePeteStakedToken } from '$/hooks/pete/usePete';
import useAuth from '$/hooks/useAuth';
import peteService from '$/services/api/pete';

import BalanceItemTemplate from './BalanceItemTemplate';
import TokenBalanceItemControls from './TokenBalanceItemControls';
import { useBalance, useIsMobile } from './hooks';
import classes from './BalancePage.module.scss';
import Detail from './Detail';
import PeteStakeButton from './buttons/PeteStakeButton';
import PeteStakeModal from './PeteStakeModal';
import ClaimPeteButton from './buttons/ClaimPeteButton';

interface Props {
    assetName: keyof Assets;
}

const EGG_ASSET_ID = getAssetID('EGG');
const TokenBalancePeteItem = ({ assetName }: Props): JSX.Element => {
    const { t } = useTranslation();
    const { userAddress } = useAuth();
    const { data, isFetching } = useBalance(assetName);
    const { balance, title, price, assetId } = data ?? { title: '', balance: 0, price: 0 };
    const isMobile = useIsMobile();
    const isEgg = assetId === EGG_ASSET_ID;
    const isWaves = assetId === null || assetId === 'WAVES';

    const mainControls = <TokenBalanceItemControls isWaves={isWaves} isEgg={isEgg} />;
    const unstaked = 0;
    const peteImg = peteService.getPeteImage();
    const { data: staked } = usePeteStakedToken(userAddress);
    const { data: claimValue } = usePeteClaimStakedToken(userAddress);
    const claimValueFormated = claimValue ? claimValue / 1e8 : 0;
    return (
        <BalanceItemTemplate
            title={title}
            cover={peteImg}
            balance={balance}
            price={price}
            mainControls={!isMobile && mainControls}
            isLoading={isFetching}
        >
            <div className={classes.row}>
                <Detail id="staked" title={t('balance.details.staked')} tooltip={t('balance.tooltips.staked')}>
                    {typeof staked === 'number' ? toFixed8(staked / 1e8) : toFixed8(0)}
                </Detail>

                {!isMobile && (typeof staked === 'number' || unstaked) && (
                    <div className={classes.controls}>
                        {claimValueFormated > 0 ? <ClaimPeteButton /> : null}
                        <PeteStakeButton isStake />
                        <PeteStakeButton isStake={false} />
                    </div>
                )}
            </div>

            {isMobile && (
                <div className={classes.mobileControls}>
                    {claimValueFormated > 0 ? <ClaimPeteButton /> : null}
                    <PeteStakeButton isStake />
                    <PeteStakeButton isStake={false} />
                    {mainControls}
                </div>
            )}
            <PeteStakeModal />
        </BalanceItemTemplate>
    );
};

export default TokenBalancePeteItem;
