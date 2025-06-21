import { metamaskService } from '$/services/api/metamask';

type InputMaskProps = {
    wavesBalance: { balance: number } | undefined;
    token: string;
    from: { name: string };
    setAmountInput: (value: string) => void;
};

export const inputMask = (
    e: React.ChangeEvent<HTMLInputElement>,
    { wavesBalance, token, from, setAmountInput }: InputMaskProps,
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
        const limitedNumber = limit.toFixed(8).replace(/\.?0+$/, '');
        setAmountInput(limitedNumber);
        return;
    }

    setAmountInput(rawInput);
};
