import React, { useCallback, useEffect, useState } from 'react';
import useAuth from '$/hooks/useAuth';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { useTranslation } from 'react-i18next';
import st from './UnitSwap.module.scss';
import MMLogo from './assets/metamask.svg';
import KLogo from './assets/keeper.svg';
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

const UnitTokenSwap: React.FC = () => {
    const { userAddress: wavesAddress, authType } = useAuth();
    const { t } = useTranslation();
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
        logo: MMLogo,
        address: '',
        name: 'Metamask',
    });
    const [to, setTo] = useState({
        logo: KLogo,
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
                logo: MMLogo,
                name: 'Metamask',
                address: tx.userAddress,
            });
            setTo({
                logo: KLogo,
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
                metamaskService.clearTransaction(tx.txHash);
                setMessage(0);
                setTxData(undefined);
                setCurrentTxBlockData(undefined);
                setIsLoading(false);
                setFrom({
                    logo: MMLogo,
                    name: 'Metamask',
                    address: metamaskAddress,
                });
            }
        },
        [authType, t, wavesAddress, metamaskAddress],
    );

    const handleConnectMetaMask = async () => {
        try {
            if (!metamaskService.isMetaMaskInstalled()) {
                showErrorMessage(t, 'bridge.messages.metamask_not_installed');
                return;
            }

            await metamaskService.init();
        } catch {
            showErrorMessage(t, 'bridge.messages.metamask_connection_error');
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

            showSuccessMessage(t, 'bridge.messages.metamask_connected');
        } catch (e) {
            showErrorMessage(t, 'bridge.messages.metamask_connection_error');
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
        } catch (err) {
            showErrorMessage(t, 'bridge.messages.transaction_data_error');
        }
    };

    const handleSwap = async () => {
        if (metamaskService.getChainId() !== metamaskService.unit0ChainId) {
            await switchOrAddMMChain();
            showSuccessMessage(t, 'bridge.messages.network_switched');
        }

        if (ethAddress !== metamaskAddress) {
            setEthAddress(metamaskAddress);
        }

        setTxHash('');
        if (to.name === 'Metamask') {
            // setProcessAmount(2); no needed it's too fast.
            await sendToM(ethAddress, to.address, amountInput, token, authType, setIsLoading, setMessage, t);
        } else if (to.name === 'Keeper' && token === 'UNIT0') {
            setProcessAmount(3);
            await swap(ethAddress, to.address, amountInput, authType, setIsLoading, setMessage, setTxData, t);
        } else {
            setProcessAmount(4);
            await tokenSwap(
                ethAddress,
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
        setCurrentTxBlockData(undefined);
        setProcessAmount(0);
    };

    const switchWallets = () => {
        const newFrom = { ...to };
        const newTo = { ...from };

        setFrom(newFrom);
        setTo(newTo);
        setAmountInput('');
        showSuccessMessage(t, 'bridge.messages.wallets_switched');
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
            setFrom({ logo: KLogo, name: 'Keeper', address: wavesAddress });
            setTo({ logo: MMLogo, name: 'Metamask', address: user.address });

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
            <div className={st.container}>
                <h1>{t('bridge.title')}</h1>
                <WalletSection from={from} to={to} isLoading={isLoading} onSwitchWallets={switchWallets} />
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
