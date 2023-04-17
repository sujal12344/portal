import { ChangeEventHandler, useState } from 'react';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { MAX_REWARD_RATIO, MIN_REWARD_RATIO } from '$/pages/MarketplaceRental/constants';
import useRentalStaticKeys from '$/hooks/marketplace-rental/useRentalStaticKeys';

export const MIN = 1;
export const MAX = MAX_REWARD_RATIO;
const DEFAULT = '50';

const normalizeValue = (incomeValue, min = MIN_REWARD_RATIO, max = MAX_REWARD_RATIO) => {
    let value = Number(incomeValue ?? 1);
    if (value > max) {
        value = max;
    }
    if (value < min) {
        value = min;
    }
    return value;
};

type useRewardRatioType = {
    setToPlayer: ChangeEventHandler<HTMLInputElement>;
    setToMe: ChangeEventHandler<HTMLInputElement>;
    onBlur: ChangeEventHandler<HTMLInputElement>;
    amount: string;
};

export default (): useRewardRatioType => {
    const [amount, setAmount] = useState(DEFAULT);
    const { minRewardPercentage, maxRewardPercentage } = useRentalStaticKeys();

    const setToPlayer = useEffectiveCallback((e) => {
        const value = Number(e.target.value ?? 1);
        setAmount(String(100 - value));
    });

    const setToMe = useEffectiveCallback((e) => {
        const value = Number(e.target.value ?? 1);
        setAmount(String(value));
    });

    const onBlur = useEffectiveCallback(() => {
        const value = normalizeValue(amount, minRewardPercentage, maxRewardPercentage);
        setAmount(String(value));
    });

    return {
        setToPlayer,
        setToMe,
        amount,
        onBlur,
    };
};
