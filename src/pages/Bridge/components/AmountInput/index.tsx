import Button from '$/components/common/Button';
import Spinner from '$/components/common/Spinner';
import Tooltip from '$/components/common/Tooltip';
import { useBalance } from '$/pages/BalancePage/hooks';
import { metamaskService } from '$/services/api/metamask';
import { ARKIMALS_BRIDEGE_TX_FEE, EXTRA_FEE, UNIT0_GAS_FEE_ESTIMATE } from '$/services/authentication/constants';
import cn from 'classnames';
import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useMetamaskBalances from '../../hooks/useMetamaskBalances';
import { inputMask } from '../../utils/inputMask';
import ProcessProgress from '../ProcessProggress';
import Select from '../Select';
import st from './AmountInput.module.scss';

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
    to: {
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
    to,
    currentTxBlockData,
    processAmount,
    onSwap,
}) => {
    const { t } = useTranslation(['BridgePage', 'BalancePage']);
    const { balances } = useMetamaskBalances();
    const limit = from.name === 'Metamask' ? (balances?.[token]?.amount ?? 0) : wavesBalance.balance;

    const { data: wavesBalanceData } = useBalance('WAVES');
    const wavesAvailable = wavesBalanceData?.balance ?? 0;

    const [insufficientFeeError, setInsufficientFeeError] = useState<string | null>(null);
    const [unit0GasFee, setUnit0GasFee] = useState<number>(UNIT0_GAS_FEE_ESTIMATE); // Dynamic gas fee estimate

    // Estimate UNIT0 gas fee when component mounts and when switching to MM->Keeper
    useEffect(() => {
        const estimateGas = async () => {
            if (from.name === 'Metamask' && to.name === 'Keeper') {
                try {
                    // Get current gas price from network
                    const gasPriceWei = await metamaskService.estimateGasPrice();
                    // Typical gas limit for bridge sendNative transaction
                    const gasLimit = 200000n;
                    // Calculate: gasPrice * gasLimit
                    const totalGasWei = gasPriceWei * gasLimit;
                    // Convert to UNIT0 (1 UNIT0 = 1e18 Wei)
                    const gasFeeUnit0 = Number(totalGasWei) / 1e18;
                    // Add 20% buffer for safety
                    const finalFee = Math.max(gasFeeUnit0 * 1.2, UNIT0_GAS_FEE_ESTIMATE);
                    setUnit0GasFee(finalFee);
                } catch (error) {
                    console.error('Failed to estimate UNIT0 gas fee:', error);
                    setUnit0GasFee(UNIT0_GAS_FEE_ESTIMATE); // Conservative fallback
                }
            }
        };

        estimateGas();
    }, [from.name, to.name]);

    // Calculate max available amount considering network fees
    const calculateMaxAmount = useCallback(async () => {
        if (!limit || limit <= 0) return 0;

        // When sending UNIT0 token from UNITS (Metamask) to WAVES (Keeper)
        // Need to reserve UNIT0 for the gas fee on UNIT0 network (dynamic)
        if (from.name === 'Metamask' && to.name === 'Keeper' && token === 'UNIT0') {
            return Math.max(0, limit - unit0GasFee);
        }

        // When sending WAVES token from WAVES (Keeper) to UNITS (Metamask)
        // Need to reserve WAVES for the transaction fee on WAVES network (fixed 0.1 WAVES + 0.005 extraFee)
        if (from.name === 'Keeper' && to.name === 'Metamask' && token === 'WAVES') {
            const totalFee = (ARKIMALS_BRIDEGE_TX_FEE + EXTRA_FEE) / 1e8;
            return Math.max(0, limit - totalFee);
        }

        // For all other tokens (EGG, etc.), no fee deduction needed
        // because the network fee is paid in the native token (WAVES or UNIT0), not the token being transferred
        return limit;
    }, [limit, from.name, to.name, token, unit0GasFee]);

    // Handle max button click with async gas estimation
    const handleMaxClick = useCallback(async () => {
        const maxAmount = await calculateMaxAmount();
        setAmountInput(maxAmount.toString());
    }, [calculateMaxAmount, setAmountInput]);

    // Validate network fees before transaction
    const validateNetworkFees = useCallback((): { isValid: boolean; error: string | null } => {
        // Keeper to Metamask (WAVES network fee validation)
        if (from.name === 'Keeper' && to.name === 'Metamask') {
            const requiredWavesFee = (ARKIMALS_BRIDEGE_TX_FEE + EXTRA_FEE) / 1e8;
            console.log('Validating WAVES fee:', { wavesAvailable, requiredWavesFee });
            // Check if user has enough WAVES for the transaction fee
            if (wavesAvailable < requiredWavesFee) {
                return {
                    isValid: false,
                    error: t('messages.insufficient_fee', {
                        requiredFee: requiredWavesFee.toFixed(4),
                        asset: 'WAVES',
                    }),
                };
            }
        }

        // Metamask to Keeper (UNIT0 network fee validation)
        if (from.name === 'Metamask' && to.name === 'Keeper') {
            const requiredUnit0Fee = unit0GasFee; // Use dynamic gas fee
            const unit0Available = balances?.UNIT0?.amount ?? 0;

            // Check if user has enough UNIT0 for the gas fee
            if (unit0Available < requiredUnit0Fee) {
                return {
                    isValid: false,
                    error: t('messages.insufficient_fee', {
                        requiredFee: requiredUnit0Fee.toFixed(4),
                        asset: 'UNIT0',
                    }),
                };
            }
        }

        return { isValid: true, error: null };
    }, [from.name, to.name, wavesAvailable, balances, unit0GasFee, t]);

    // Handle swap with fee validation
    const handleSwapClick = useCallback(() => {
        const validation = validateNetworkFees();
        if (!validation.isValid) {
            setInsufficientFeeError(validation.error);
            return;
        }
        setInsufficientFeeError(null);
        onSwap();
    }, [validateNetworkFees, onSwap]);

    return (
        <div className={st.bottom}>
            <div className={st.bottomInput}>
                <p>{t('amount')}</p>
                <div className={st.assetInput}>
                    <Select token={token} setToken={setToken} setAmountInput={setAmountInput} limit={limit} />
                    <div className={st.inputWrapper}>
                        <input
                            className={cn({ [st.disabled]: isLoading })}
                            value={amountInput}
                            onChange={(e) =>
                                inputMask(e, { wavesBalance, token, from, to, setAmountInput, unit0GasFee })
                            }
                            placeholder="0"
                            type="text"
                            disabled={ethAddress === '' || isLoading || isBalanceLoading}
                        />
                        <Tooltip
                            position="top"
                            theme="blue"
                            className={st.maxButtonTooltip}
                            isHideTooltip={!(!limit || limit === 0)}
                            target={
                                <Button
                                    className={st.maxButton}
                                    onClick={handleMaxClick}
                                    disabled={
                                        ethAddress === '' || isLoading || isBalanceLoading || !limit || limit === 0
                                    }
                                    color="default"
                                >
                                    {t('max')}
                                </Button>
                            }
                        >
                            <div>{t('messages.no_token_available', { token })}</div>
                        </Tooltip>
                    </div>
                </div>
            </div>
            {isLoading && from.name === 'Metamask' && <p>{t('loading')}</p>}
            <ProcessProgress
                currentProcess={message}
                currentTxBlockData={currentTxBlockData}
                processAmount={processAmount}
            />
            <Tooltip
                key={insufficientFeeError || 'no-error'}
                position="top"
                theme="blue"
                className={st.insufficientFeeTooltip}
                isHideTooltip={!insufficientFeeError}
                target={
                    <Button
                        disabled={isLoading || !Number(amountInput) || ethAddress === '' || !!insufficientFeeError}
                        onClick={handleSwapClick}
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
                }
            >
                <div>{insufficientFeeError}</div>
            </Tooltip>
            <span style={{ fontSize: '12px', opacity: 0.6, textAlign: 'end' }}>
                {t('leasing.text_fee', { ns: 'BalancePage' })} 0.1 {from.name === 'Metamask' ? 'UNIT0' : 'WAVES'}
            </span>
        </div>
    );
};

export default AmountInput;
