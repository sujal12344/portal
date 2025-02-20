import { useTranslation } from 'react-i18next';

import type { Assets } from '$shared/constants';
import { getAssetID } from '$shared/domain/constants';

import { usePeteClaimStakedToken, usePeteStakedToken } from '$/hooks/pete/usePete';
import useAuth from '$/hooks/useAuth';
import peteService from '$/services/api/pete';
import { toFixed8 } from '$/utils/formatNumber';

import BalanceItemTemplate from './BalanceItemTemplate';
import classes from './BalancePage.module.scss';
import Detail from './Detail';
import PeteStakeModal from './PeteStakeModal';
import TokenBalanceItemControls from './TokenBalanceItemControls';
import ClaimPeteButton from './buttons/ClaimPeteButton';
import PeteStakeButton from './buttons/PeteStakeButton';
import { useBalance, useIsMobile } from './hooks';
import icoPuzzle from '$/assets/svg/puzzle_logo.png';
import icoPete from '$/assets/svg/DUCK-GGGGGGGG.svg';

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
    const { data: staked } = usePeteStakedToken(userAddress);
    const { data: claimValue } = usePeteClaimStakedToken(userAddress);
    const claimValueFormated = claimValue ? claimValue / 1e8 : 0;
    return (
        <BalanceItemTemplate
            title={title}
            cover={icoPete}
            balance={balance}
            price={price}
            mainControls={!isMobile && mainControls}
            isLoading={isFetching}
            className={classes.icoPete}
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
