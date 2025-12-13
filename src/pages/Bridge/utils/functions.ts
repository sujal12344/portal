import { base58Decode } from '@waves/ts-lib-crypto';
import { bytesToHex } from '@metamask/utils';
import { getAssetID, getEthAdress } from '$shared/domain/constants';
import { Assets, DECIMAL } from '$shared/constants';
import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { metamaskService } from '$/services/api/metamask';
import { BridgeTransactionData } from '$/services/api/metamask/MetamaskService';
import { ETH_DECIMALS, ETHEREUM_ASSETS } from '$shared/constants/assets';
import { getEnv } from '$shared/utils';

/**
 * Centralized error handler for bridge transactions
 * Determines error type and returns appropriate i18n key with params
 */
const handleBridgeError = (err: any, t: any, tryParseJson = false) => {
    console.error('Bridge operation failed:', err);

    let errorKey = 'messages.swap_failed';
    let errorParams = {};

    if (!err?.message) {
        showErrorMessage(t, errorKey);
        return;
    }

    // Try to parse Keeper/Waves JSON errors if requested
    if (tryParseJson) {
        try {
            const parsed = JSON.parse(err.message);
            if (parsed?.message) {
                errorKey = 'messages.unknown_error';
                errorParams = { error: parsed.message };
                showErrorMessage(t, errorKey, errorParams);
                return;
            }
        } catch {
            // Not a JSON error, continue with regular error handling
        }
    }

    // Check error message for specific error types
    const errorMsg = err.message.toLowerCase();

    switch (true) {
        case errorMsg.includes('user denied') || errorMsg.includes('user rejected'):
            errorKey = 'messages.user_rejected_transaction';
            break;

        case errorMsg.includes('insufficient funds') || errorMsg.includes('insufficient balance'):
            errorKey = 'messages.insufficient_funds';
            break;

        case errorMsg.includes('web3validatorerror') || errorMsg.includes('validation'):
            errorKey = 'messages.validation_error';
            errorParams = { error: err.message.split(':')[1]?.trim() || err.message };
            break;

        case errorMsg.includes('network') || errorMsg.includes('timeout') || errorMsg.includes('connection'):
            errorKey = 'messages.network_error';
            break;

        default:
            errorKey = 'messages.unknown_error';
            errorParams = { error: err.message };
            break;
    }

    showErrorMessage(t, errorKey, errorParams);
};

export const withdraw = async (wdArgs, authType, isNative = true, t) => {
    try {
        if (isNative) {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.withdrawSignedTx,
                authType,
                wdArgs,
            );
            await waitForTransaction();
            showSuccessMessage(t, 'messages.withdraw_success');
            return;
        }

        const { waitForTransaction } = await transactionService.invokeAuthService(
            authService.withdrawTokenSignedTx,
            authType,
            wdArgs,
        );
        showSuccessMessage(t, 'messages.withdraw_success');
        await waitForTransaction();
    } catch (err: any) {
        showErrorMessage(t, JSON.parse(err.message).message);
    }
};

export const swap = async (
    ethAddress: string,
    wavesAddress: string,
    amountInput: string,
    authType: string,
    setIsLoading: (isLoading: boolean) => void,
    setMessage: (message: number) => void,
    setTxData: (txData: BridgeTransactionData | undefined) => void,
    t,
) => {
    if (!ethAddress || !wavesAddress) {
        return;
    }

    if (!amountInput || parseFloat(amountInput) <= 0) {
        return;
    }

    setIsLoading(true);
    try {
        const clAccountAddress = wavesAddress;
        const clAccountPkHashBytes = base58Decode(clAccountAddress).slice(2, 22);
        const elBridgeAddress = getEthAdress('UNIT0_NATIVE_BRIDGE');
        const tokenBridgeAddress = getEthAdress('UNIT0_TOKEN_BRIDGE');

        setMessage(3);

        const output = await metamaskService.sendToNativeM(
            elBridgeAddress,
            tokenBridgeAddress,
            clAccountPkHashBytes,
            Number(amountInput),
        );
        setMessage(4);
        setTxData(output);

        const previousAmount = metamaskService.getTokenBalance('UNIT0');
        const wdArgs = await metamaskService.sendNativeProof(output);
        try {
            await metamaskService.waitForUpdatedTokenBalance('UNIT0', previousAmount?.amount ?? 0);
        } catch (balanceError) {
            console.warn('Balance update detection failed, proceeding:', balanceError);
        }

        try {
            await metamaskService.getUserBalance();
        } catch (balanceError) {
            console.warn('Failed to refresh MetaMask balance after native swap, proceeding:', balanceError);
        }
        setTimeout(() => {
            metamaskService.getUserBalance().catch(() => {});
        }, 4000);

        showSuccessMessage(t, 'messages.send_success', {
            amount: Number(amountInput).toFixed(2),
            token: 'UNIT0',
        });

        metamaskService.clearTransaction(output.txHash, output.blockHash);
        await withdraw(wdArgs, authType, true, t);
    } catch (err: any) {
        handleBridgeError(err, t);
    } finally {
        setIsLoading(false);
        setMessage(0);
        setTxData(undefined);
    }
};

export const tokenSwap = async (
    ethAddress: string,
    wavesAddress: string,
    amountInput: string,
    token: string,
    authType: string,
    setIsLoading: (isLoading: boolean) => void,
    setMessage: (message: number) => void,
    setTxData: (txData: BridgeTransactionData | undefined) => void,
    t,
) => {
    if (!ethAddress || !wavesAddress) {
        return;
    }

    setIsLoading(true);
    try {
        const clAccountAddress = wavesAddress;
        const clAccountPkHashBytes = base58Decode(clAccountAddress).slice(2, 22);
        const elBridgeAddress = getEthAdress('UNIT0_NATIVE_BRIDGE');
        const tokenBridgeAddress = getEthAdress('UNIT0_TOKEN_BRIDGE');

        setMessage(2);
        const output = await metamaskService.sendTokenM(
            tokenBridgeAddress,
            elBridgeAddress,
            token,
            bytesToHex(clAccountPkHashBytes),
            Number(amountInput),
            setMessage,
        );
        setMessage(4);
        setTxData(output);

        const previousAmount = metamaskService.getTokenBalance(token);
        const wdArgs = await metamaskService.sendTokenProof(output);

        try {
            await metamaskService.waitForUpdatedTokenBalance(token, previousAmount?.amount ?? 0);
        } catch (balanceError) {
            console.warn('Balance update detection failed, proceeding:', balanceError);
        }

        try {
            await metamaskService.getUserBalance();
        } catch (balanceError) {
            console.warn('Failed to refresh MetaMask balance after token swap, proceeding:', balanceError);
        }
        setTimeout(() => {
            metamaskService.getUserBalance().catch(() => {});
        }, 4000);

        showSuccessMessage(t, 'messages.send_success', { amount: Number(amountInput).toFixed(2), token });

        metamaskService.clearTransaction(output.txHash, output.blockHash);
        await withdraw(wdArgs, authType, false, t);
    } catch (err: any) {
        handleBridgeError(err, t);
    } finally {
        setIsLoading(false);
        setMessage(0);
        setTxData(undefined);
    }
};

export const sendToM = async (
    ethAddress: string,
    wavesAddress: string,
    amountInput: string,
    token: string,
    authType: string,
    setIsLoading: (isLoading: boolean) => void,
    setMessage: (message: number) => void,
    t,
) => {
    if (!ethAddress || !wavesAddress || getAssetID(token as keyof Assets) === undefined) {
        return;
    }

    setMessage(2);
    setIsLoading(true);
    try {
        const { waitForTransaction } = await transactionService.invokeAuthService(
            authService.lockAndTransfer,
            authType,
            ethAddress,
            getAssetID(token as keyof Assets),
            Number(amountInput) * DECIMAL[token as keyof Assets],
        );
        setMessage(3);
        const previousAmount = metamaskService.getTokenBalance(token);
        await waitForTransaction();

        showSuccessMessage(t, 'messages.send_success', { amount: Number(amountInput).toFixed(2), token });

        (async () => {
            try {
                await metamaskService.waitForUpdatedTokenBalance(token, previousAmount?.amount ?? 0);
            } catch (balanceError) {
                console.warn('Balance update detection failed, but transaction succeeded:', balanceError);
            }

            try {
                await metamaskService.getUserBalance();
            } catch (balanceError) {
                console.warn('Failed to refresh MetaMask balance after sendToM, proceeding:', balanceError);
            }
            setTimeout(() => {
                metamaskService.getUserBalance().catch(() => {});
            }, 4000);
        })();

        const storageKey = `ImportedAssets:${ethAddress}`;
        const importedRaw = localStorage.getItem(storageKey);
        const importedTokens: string[] = importedRaw ? JSON.parse(importedRaw) : [];

        const symbol = token === 'TRANSITUM' ? 'TNM' : token;

        if (!importedTokens.includes(token)) {
            const tokens = ETHEREUM_ASSETS[getEnv().toUpperCase()];

            try {
                await metamaskService.addToken(symbol, tokens[token], ETH_DECIMALS[token]);
                importedTokens.push(token);
                localStorage.setItem(storageKey, JSON.stringify(importedTokens));
            } catch (addTokenError) {
                console.warn('Failed to add token to MetaMask proceeding:', addTokenError);
            }
        }

        setIsLoading(false);
    } catch (err: any) {
        handleBridgeError(err, t, true); // true = try to parse JSON errors from Keeper/Waves
    } finally {
        setIsLoading(false);
    }
};

export const switchOrAddMMChain = async () => {
    await metamaskService.switchOrAddChain();
};
