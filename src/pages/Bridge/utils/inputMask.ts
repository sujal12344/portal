import { metamaskService } from '$/services/api/metamask';
import { ARKIMALS_BRIDEGE_TX_FEE, EXTRA_FEE } from '$/services/authentication/constants';

type InputMaskProps = {
    wavesBalance: { balance: number } | undefined;
    token: string;
    from: { name: string };
    to: { name: string };
    setAmountInput: (value: string) => void;
    unit0GasFee: number;
};

export const inputMask = (
    e: React.ChangeEvent<HTMLInputElement>,
    { wavesBalance, token, from, to, setAmountInput, unit0GasFee }: InputMaskProps,
) => {
    if (!metamaskService.userBalance || !wavesBalance) return;

    let rawInput = e.target.value;
    rawInput = rawInput.replace(/[^0-9.,]/g, '');

    const separatorMatch = rawInput.match(/[.,]/);
    if (separatorMatch) {
        const sepIndex = rawInput.indexOf(separatorMatch[0]);
        const integerPart = rawInput.slice(0, sepIndex).replace(/^0+(?=\d)/, '') || '0';
        const decimalPart = rawInput
            .slice(sepIndex + 1)
            .replace(/[.,]/g, '')
            .slice(0, 8);
        rawInput = decimalPart ? `${integerPart}.${decimalPart}` : `${integerPart}.`;
    } else {
        rawInput = rawInput.replace(/^0+(?=\d)/, '') || '0';
    }

    if (rawInput.endsWith('.')) {
        setAmountInput(rawInput);
        return;
    }

    const limit = from.name === 'Metamask' ? metamaskService.getTokenBalance(token).amount : wavesBalance.balance;

    if (limit <= 0) {
        setAmountInput('0');
        return;
    }

    const numericValue = Number(rawInput);
    if (isNaN(numericValue)) {
        setAmountInput('0');
        return;
    }

    if (numericValue > limit) {
        // Apply the same fee deduction logic as MAX button
        let maxAvailable = limit;

        // Keeper to Metamask: Deduct WAVES transaction fee (0.1 + 0.009)
        if (from.name === 'Keeper' && to.name === 'Metamask' && token === 'WAVES') {
            const totalFee = (ARKIMALS_BRIDEGE_TX_FEE + EXTRA_FEE) / 1e8;
            maxAvailable = Math.max(0, limit - totalFee);
        }

        // Metamask to Keeper: Deduct UNIT0 gas fee (dynamic, ~1 UNIT0)
        if (from.name === 'Metamask' && to.name === 'Keeper' && token === 'UNIT0') {
            maxAvailable = Math.max(0, limit - unit0GasFee);
        }

        const limitedNumber = maxAvailable.toFixed(8).replace(/\.?0+$/, '');
        setAmountInput(limitedNumber);
        return;
    }

    setAmountInput(rawInput);
};
