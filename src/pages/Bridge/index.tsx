import React, { useCallback, useEffect, useState } from 'react';
import useAuth from '$/hooks/useAuth';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { useTranslation } from 'react-i18next';
import st from './UnitSwap.module.scss';
import { withdraw, swap, tokenSwap, sendToM, switchOrAddMMChain } from './utils/functions';
import { RPC_URL } from '$/constants';
import { useBalance } from '../BalancePage/hooks';
import { Assets } from '$shared/constants';
import useMetamask from './hooks/useMetamask';
import WalletSection from './components/WalletSection';
import TransactionHashInput from './components/TransactionHashInput';
import AmountInput from './components/AmountInput';
import { metamaskService } from '$/services/api/metamask';
import { BridgeTransactionData } from '$/services/api/metamask/MetamaskService';
import Button from '$/components/common/Button';

const WAVES_LOGO = './static/img/token/waves.svg';
const UNIT0_LOGO = './static/img/token/unit0.png';

const UnitTokenSwap: React.FC = () => {
    const { userAddress: wavesAddress, authType } = useAuth();
    const { t } = useTranslation('BridgePage');
    const { metamaskAddress } = useMetamask();
    const [txData, setTxData] = useState<BridgeTransactionData | undefined>();
    const [currentTxBlockData, setCurrentTxBlockData] = useState<
        { currentBlock: number; withdrawBlock: number } | undefined
    >();
    const [ethAddress, setEthAddress] = useState('');
    const [amountInput, setAmountInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<number>(0);
    const [token, setToken] = useState('UNIT0');
    const {
        data: wavesBalance,
        isLoading: isBalanceLoading,
        refetch: refetchBalance,
    } = useBalance(token as keyof Assets, {
        withoutPrice: true,
    });
    const [txHash, setTxHash] = useState('');
    const [processAmount, setProcessAmount] = useState(0);

    const [from, setFrom] = useState({
        logo: WAVES_LOGO,
        address: '',
        name: 'Metamask',
    });
    const [to, setTo] = useState({
        logo: UNIT0_LOGO,
        address: '',
        name: 'Keeper',
    });

    const runPastTransaction = useCallback(
        async (tx: BridgeTransactionData) => {
            if (!tx) return;
            setTxData(tx);
            setIsLoading(true);

            const txAmount = Number(tx.amount) / 10 ** 18;

            setAmountInput(txAmount.toString());
            await metamaskService.connect();

            setEthAddress(tx.userAddress);
            setMessage(3);
            const isNative = tx.type === 'native';

            setFrom({
                logo: UNIT0_LOGO,
                name: 'Metamask',
                address: tx.userAddress,
            });
            setTo({
                logo: WAVES_LOGO,
                name: 'Keeper',
                address: wavesAddress,
            });

            if (tx.tokenName === undefined) {
                setToken('UNIT0');
            } else {
                setToken(tx.tokenName);
            }
            setProcessAmount(isNative ? 3 : 4);

            try {
                const wdArgs = isNative
                    ? await metamaskService.sendNativeProof(tx)
                    : await metamaskService.sendTokenProof(tx);

                await withdraw(wdArgs, authType, isNative, t);
            } catch (err) {
                console.error(err);
            } finally {
                metamaskService.clearTransaction(tx.txHash, tx.blockHash);
                await metamaskService.getUserBalance();
                setMessage(0);
                setTxData(undefined);
                setCurrentTxBlockData(undefined);
                setIsLoading(false);
                setFrom({
                    logo: UNIT0_LOGO,
                    name: 'Metamask',
                    address: metamaskAddress,
                });
            }
        },
        [authType, t, wavesAddress, metamaskAddress],
    );

    const handleCleanConnectMetaMask = async () => {
        try {
            if (!metamaskService.isMetaMaskInstalled()) {
                showErrorMessage(t, 'messages.metamask_not_installed');
                return;
            }

            await metamaskService.init();
        } catch {
            showErrorMessage(t, 'messages.metamask_connection_error');
        }

        try {
            await metamaskService.connectWallet();
            setEthAddress(metamaskAddress);

            if (to.name === 'Metamask') {
                setTo({ ...to, address: metamaskAddress });
            } else {
                setFrom({ ...from, address: metamaskAddress });
            }

            showSuccessMessage(t, 'messages.metamask_connected');
        } catch (e) {
            showErrorMessage(t, 'messages.metamask_connection_error');
            console.error(e);
        }
    };
    const handleConnectMetaMask = async () => {
        try {
            if (!metamaskService.isMetaMaskInstalled()) {
                showErrorMessage(t, 'messages.metamask_not_installed');
                return;
            }

            await metamaskService.init();
        } catch {
            showErrorMessage(t, 'messages.metamask_connection_error');
        }

        if (ethAddress !== metamaskAddress && metamaskAddress !== '') {
            setEthAddress(metamaskAddress);
        }

        try {
            await metamaskService.connect();
            setEthAddress(metamaskAddress);

            if (to.name === 'Metamask') {
                setTo({ ...to, address: metamaskAddress });
            } else {
                setFrom({ ...from, address: metamaskAddress });
            }

            showSuccessMessage(t, 'messages.metamask_connected');
        } catch (e) {
            showErrorMessage(t, 'messages.metamask_connection_error');
            console.error(e);
        }
    };

    const handleSubmitTxHash = async () => {
        if (!txHash || isLoading) return;

        try {
            const data = await metamaskService.getTransactionDataByHash(txHash);
            if (!data) return;
            setAmountInput((Number(data.amount) / 10 ** 18).toString());
            setEthAddress(data.userAddress);
            metamaskService.saveTransactionData(data);
            await runPastTransaction(data);
        } catch {
            showErrorMessage(t, 'messages.transaction_data_error');
        }
    };

    const handleSwap = async () => {
        if (metamaskService.getChainId() !== metamaskService.unit0ChainId) {
            await switchOrAddMMChain();
            showSuccessMessage(t, 'messages.network_switched');
        }

        const effectiveEthAddress = metamaskAddress || ethAddress;
        if (!effectiveEthAddress || !wavesAddress) {
            showErrorMessage(t, 'messages.address_required');
            return;
        }

        if (ethAddress !== metamaskAddress && metamaskAddress) {
            setEthAddress(metamaskAddress);
        }

        setTxHash('');
        if (to.name === 'Metamask') {
            await sendToM(effectiveEthAddress, to.address, amountInput, token, authType, setIsLoading, setMessage, t);
        } else if (to.name === 'Keeper' && token === 'UNIT0') {
            setProcessAmount(3);
            await swap(effectiveEthAddress, to.address, amountInput, authType, setIsLoading, setMessage, setTxData, t);
        } else {
            setProcessAmount(4);
            await tokenSwap(
                effectiveEthAddress,
                to.address,
                amountInput,
                token,
                authType,
                setIsLoading,
                setMessage,
                setTxData,
                t,
            );
        }
        await refetchBalance();
        // Refresh MetaMask balance after transaction
        await metamaskService.getUserBalance();
        setCurrentTxBlockData(undefined);
        setProcessAmount(0);
    };

    const switchWallets = () => {
        const newFrom = { ...to };
        const newTo = { ...from };

        setFrom(newFrom);
        setTo(newTo);
        setAmountInput('');
        showSuccessMessage(t, 'messages.wallets_switched');
    };

    useEffect(() => {
        const init = async () => {
            const { Web3Eth } = await import('web3-eth');

            const ecApi = new Web3Eth(RPC_URL);
            ecApi.transactionConfirmationBlocks = 1;
            ecApi.transactionBlockTimeout = 10;
            ecApi.transactionPollingTimeout = 120000;
            ecApi.transactionPollingInterval = 3000;

            const user = metamaskService.getUser();
            setFrom({ logo: WAVES_LOGO, name: 'Keeper', address: wavesAddress });
            setTo({ logo: UNIT0_LOGO, name: 'Metamask', address: user.address });

            const tx = metamaskService.getTransaction();
            if (tx) {
                runPastTransaction(tx);
            }
        };

        init();
    }, [wavesAddress, runPastTransaction]);

    useEffect(() => {
        if (!metamaskAddress || isLoading) return;
        const switchWallet = async () => {
            setEthAddress(metamaskAddress);
            setTo((to) => {
                if (to.name === 'Metamask') return { ...to, address: metamaskAddress };
                return to;
            });
            setFrom((from) => {
                if (from.name === 'Metamask') return { ...from, address: metamaskAddress };
                return from;
            });
        };

        switchWallet();
    }, [metamaskAddress, isLoading, token]);

    useEffect(() => {
        if (!metamaskAddress) {
            handleConnectMetaMask();
        } else {
            (async () => {
                await metamaskService.addAllTokens();
            })();
        }
        setAmountInput('0');
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [metamaskAddress]);

    useEffect(() => {
        if (txData) {
            const intervalId = setInterval(async () => {
                const data = await metamaskService.checkCurrentProof(txData);
                setCurrentTxBlockData(data);

                if (!txData) {
                    clearInterval(intervalId);
                    setCurrentTxBlockData(undefined);
                }
            }, 2000);

            return () => {
                clearInterval(intervalId);
                setCurrentTxBlockData(undefined);
            };
        }
    }, [txData]);

    useEffect(() => {
        if (currentTxBlockData) {
            setMessage(4);
        }
    }, [currentTxBlockData]);

    return (
        <div className={st.mainPage}>
            <div className={`${st.container} xmas-bg-dark`}>
                <h1>{t('title')}</h1>
                <div className={`${st.walletCard} bridge-page-wallet-card-event`}>
                    <WalletSection from={from} to={to} isLoading={isLoading} onSwitchWallets={switchWallets} />
                    <Button onClick={handleCleanConnectMetaMask} className={st.changeWalletButton}>
                        {t('change_wallet')}
                    </Button>
                </div>
                <AmountInput
                    token={token}
                    setToken={setToken}
                    amountInput={amountInput}
                    setAmountInput={setAmountInput}
                    isLoading={isLoading}
                    isBalanceLoading={isBalanceLoading}
                    ethAddress={ethAddress}
                    wavesBalance={wavesBalance}
                    message={message}
                    from={from}
                    to={to}
                    onSwap={handleSwap}
                    currentTxBlockData={currentTxBlockData}
                    processAmount={processAmount}
                />
            </div>

            <TransactionHashInput
                isLoading={isLoading}
                onSubmit={handleSubmitTxHash}
                setTxHash={setTxHash}
                txHash={txHash}
            />
        </div>
    );
};

export default UnitTokenSwap;
