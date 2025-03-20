import { FC } from 'react';
import st from './StakedStatistics.module.css';
import TotalItem from '../../../Pool/components/Statistics/TotalItem';
import Button from '$/components/common/Button';
import useStakedStats from '../../hooks/useStakedStats';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import useAuth from '$/hooks/useAuth';
import { useTranslation } from 'react-i18next';

const StakedStatistics: FC = () => {
    const { t } = useTranslation();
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
        <div className={st.containerCent}>
            <div className={st.container}>
                <p className={st.title}>{t('animals.felines')}</p>

                <TotalItem title={t('statistics.staked.feline.locked')} value={String(stats.feline.global)} />
                <TotalItem title={t('statistics.staked.feline.locked_fp')} value={String(stats.feline.globalFp)} />

                <Button color="darkGray" onClick={handlePeteClaim}>
                    {t('statistics.staked.buttons.claim_pete')}
                </Button>
            </div>
            <div className={st.container}>
                <p className={st.title}>{t('animals.eagles')}</p>
                <TotalItem title={t('statistics.staked.eagle.locked')} value={String(stats.eagle.global)} />
                <TotalItem title={t('statistics.staked.eagle.locked_fp')} value={String(stats.eagle.globalFp)} />

                <Button color="darkGray" onClick={handlePuzzleClaim}>
                    {t('statistics.staked.buttons.claim_puzzle')}
                </Button>
            </div>
            <div className={st.container}>
                <p className={st.title}>{t('animals.canines')}</p>

                <TotalItem title={t('statistics.staked.canine.locked')} value={String(stats.canine.global)} />
                <TotalItem title={t('statistics.staked.canine.locked_fp')} value={String(stats.canine.globalFp)} />

                <div className={st.canineButtons}>
                    <Button color="darkGray" onClick={handleClaimAndLiquidate} disabled={stats.wavesBalance < 1500000}>
                        {t('statistics.staked.buttons.claim_and_liquidate')}
                    </Button>
                    <Button color="darkGray" onClick={handleTransferRewards}>
                        {t('statistics.staked.buttons.transfer')}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default StakedStatistics;
