import Tooltip from '$/components/common/Tooltip';
import { useTranslation } from 'react-i18next';
import st from '../AmountInput/AmountInput.module.scss';

const BridgeTimerEstimation = ({
    currentTxBlockData,
}: {
    currentTxBlockData: { withdrawBlock: number; currentBlock: number };
}) => {
    const { t } = useTranslation('BridgePage');
    const totalBlocks = Math.max(currentTxBlockData.withdrawBlock - currentTxBlockData.currentBlock, 0);

    return (
        <div className={st.timerContainer}>
            <Tooltip position="top" target={<div className={st.tooltip}>?</div>}>
                <p>{t('blocks_estimation.tooltip')}</p>
            </Tooltip>
            <p>
                {totalBlocks
                    ? `${totalBlocks} ${t('blocks_estimation.blocks_remaining')}`
                    : t('blocks_estimation.waiting_claim')}
            </p>
        </div>
    );
};

export default BridgeTimerEstimation;
