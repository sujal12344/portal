import React from 'react';
import { useTranslation } from 'react-i18next';
import Button from '$/components/common/Button';
import st from './TransactionHashInput.module.scss';
import mainClass from '../../UnitSwap.module.scss';

interface TransactionHashInputProps {
    txHash: string;
    setTxHash: (hash: string) => void;
    isLoading: boolean;
    onSubmit: () => void;
}

const TransactionHashInput: React.FC<TransactionHashInputProps> = ({ txHash, setTxHash, isLoading, onSubmit }) => {
    const { t } = useTranslation('BridgePage');

    return (
        <div className={`${mainClass.container} card-container-event`}>
            <h1 className={`${st.errorTitle} error-title-event`}>{t('tx_input.title')}</h1>
            <p className={st.errorDescription}>{t('tx_input.description')}</p>
            <div className={st.txInput}>
                <input
                    className={`${st.txHashInput} input-field-event`}
                    value={txHash}
                    onChange={(e) => setTxHash(e.target.value)}
                    placeholder={t('tx_input.placeholder')}
                />
                <Button
                    shape="rounded"
                    disabled={isLoading}
                    onClick={onSubmit}
                    className={`${st.submitButton} action-button-event`}
                >
                    {isLoading ? t('tx_input.button.processing') : t('tx_input.button.text')}
                </Button>
            </div>
        </div>
    );
};

export default TransactionHashInput;
