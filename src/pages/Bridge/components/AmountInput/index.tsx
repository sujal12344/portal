import React from 'react';
import cn from 'classnames';
import { useTranslation } from 'react-i18next';
import Spinner from '$/components/common/Spinner';
import Button from '$/components/common/Button';
import Select from '../Select';
import st from './AmountInput.module.scss';
import { inputMask } from '../../utils/inputMask';
import ProcessProgress from '../ProcessProggress';
import { metamaskService } from '$/services/api/metamask';

interface AmountInputProps {
    token: string;
    setToken: (token: string) => void;
    amountInput: string;
    setAmountInput: (amount: string) => void;
    isLoading: boolean;
    isBalanceLoading: boolean;
    ethAddress: string;
    wavesBalance;
    message: number;
    from: {
        logo: string;
        address: string;
        name: string;
    };
    currentTxBlockData: { currentBlock: number; withdrawBlock: number } | undefined;
    processAmount: number;
    onSwap: () => void;
}

const AmountInput: React.FC<AmountInputProps> = ({
    token,
    setToken,
    amountInput,
    setAmountInput,
    isLoading,
    isBalanceLoading,
    ethAddress,
    wavesBalance,
    message,
    from,
    currentTxBlockData,
    processAmount,
    onSwap,
}) => {
    const { t } = useTranslation(['BridgePage', 'BalancePage']);
    const limit =
        from.name === 'Metamask' && !!metamaskService.userBalance
            ? metamaskService.getTokenBalance(token).amount
            : wavesBalance.balance;

    return (
        <div className={st.bottom}>
            <div className={st.bottomInput}>
                <p>{t('amount')}</p>
                <div className={st.assetInput}>
                    <Select token={token} setToken={setToken} setAmountInput={setAmountInput} limit={limit} />
                    <input
                        className={cn({ [st.disabled]: isLoading })}
                        value={amountInput}
                        onChange={(e) => inputMask(e, { wavesBalance, token, from, setAmountInput })}
                        placeholder="0"
                        type="text"
                        disabled={ethAddress === '' || isLoading || isBalanceLoading}
                    />
                </div>
            </div>
            {isLoading && from.name === 'Metamask' && <p>{t('loading')}</p>}
            <ProcessProgress
                currentProcess={message}
                currentTxBlockData={currentTxBlockData}
                processAmount={processAmount}
            />
            <Button
                disabled={isLoading || !Number(amountInput) || ethAddress === ''}
                onClick={onSwap}
                shape="rounded"
                className={st.swapButton}
            >
                {isLoading ? (
                    <div className={st.loader}>
                        <p>{t(`swap_button.process_${message}`)}</p>
                        <Spinner />
                    </div>
                ) : (
                    t('swap_button.process_1', {
                        amount: amountInput,
                        token: amountInput === '' ? '' : token,
                    })
                )}
            </Button>
            <span style={{ fontSize: '12px', opacity: 0.6, textAlign: 'end' }}>
                {t('leasing.text_fee', { ns: 'BalancePage' })} 0.1 {from.name === 'Metamask' ? 'UNIT0' : 'WAVES'}
            </span>
        </div>
    );
};

export default AmountInput;
