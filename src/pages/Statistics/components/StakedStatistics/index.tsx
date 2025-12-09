import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import useAuth from '$/hooks/useAuth';
import useStakedStats from '../../hooks/useStakedStats';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';

import st from '../../Statistics.module.scss';
import TotalItem from '../TotalItem';

const StakedStatistics: FC = () => {
    const { t } = useTranslation(['StatisticsPage', 'translations'], { nsMode: 'fallback' });
    const stats = useStakedStats();
    const { authType } = useAuth();

    const handlePeteClaim = async () => {
        const response = await transactionService.invokeAuthService(authService.claimRewardPete, authType);
        await response.waitForTransaction();
    };

    const handleClaimAndLiquidate = async () => {
        const response = await transactionService.invokeAuthService(authService.claimAndLiquidateLP, authType);
        await response.waitForTransaction();
    };

    const handleTransferRewards = async () => {
        const response = await transactionService.invokeAuthService(
            authService.transferRewardsToCanineStaking,
            authType,
        );
        await response.waitForTransaction();
    };

    const handlePuzzleClaim = async () => {
        const response = await transactionService.invokeAuthService(authService.claimRewardPuzzle, authType);
        await response.waitForTransaction();
    };

    return (
        <div className={st.container}>
            <div className={`${st.totals} xmas-bg-dark`}>
                <div className={`xmas-bg-slight-lighter`}>
                    <h6 className={st.h6}>{t('animals.felines')}</h6>
                    <TotalItem title={t('staked.feline.locked')} value={String(stats.feline.global)} />
                    <TotalItem title={t('staked.feline.locked_fp')} value={String(stats.feline.globalFp)} />
                    <button color="darkGray" onClick={handlePeteClaim} className={st.buttons}>
                        {t('staked.buttons.claim_pete')}
                    </button>
                </div>
                <div className={`xmas-bg-slight-lighter`}>
                    <h6 className={st.h6}>{t('animals.eagles')}</h6>
                    <TotalItem title={t('staked.eagle.locked')} value={String(stats.eagle.global)} />
                    <TotalItem title={t('staked.eagle.locked_fp')} value={String(stats.eagle.globalFp)} />
                    <button color="darkGray" onClick={handlePuzzleClaim} className={st.buttons}>
                        {t('staked.buttons.claim_puzzle')}
                    </button>
                </div>
                <div className={`xmas-bg-slight-lighter`}>
                    <h6 className={st.h6}>{t('animals.canines')}</h6>
                    <TotalItem title={t('staked.canine.locked')} value={String(stats.canine.global)} />
                    <TotalItem title={t('staked.canine.locked_fp')} value={String(stats.canine.globalFp)} />
                    <div className={st.canineButtons}>
                        <button
                            color="darkGray"
                            onClick={handleClaimAndLiquidate}
                            disabled={stats.wavesBalance < 1500000}
                            className={st.buttons}
                        >
                            {t('staked.buttons.claim_and_liquidate')}
                        </button>
                        <button color="darkGray" onClick={handleTransferRewards} className={st.buttons}>
                            {t('staked.buttons.transfer')}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StakedStatistics;
