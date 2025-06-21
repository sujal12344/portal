import Tooltip from '$/components/common/Tooltip';
import { useTranslation } from 'react-i18next';
import st from '../AmountInput/AmountInput.module.scss';

const BridgeTimerEstimation = ({
    currentTxBlockData,
}: {
    currentTxBlockData: { withdrawBlock: number; currentBlock: number };
}) => {
    const { t } = useTranslation();
    const totalBlocks = Math.max(currentTxBlockData.withdrawBlock - currentTxBlockData.currentBlock, 0);

    return (
        <div className={st.timerContainer}>
            <Tooltip position="top" target={<div className={st.tooltip}>?</div>}>
                <p>{t('bridge.blocks_estimation.tooltip')}</p>
            </Tooltip>
            <p>
                {totalBlocks
                    ? `${totalBlocks} ${t('bridge.blocks_estimation.blocks_remaining')}`
                    : t('bridge.blocks_estimation.waiting_claim')}
            </p>
        </div>
    );
};

export default BridgeTimerEstimation;
