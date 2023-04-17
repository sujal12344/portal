import { SyntheticEvent, useState } from 'react';
import { useParams } from 'react-router-dom';

import { WAVES_DECIMALS } from '$shared/constants';

import { useDuckDetails } from '$/hooks/duck';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { MAX_SUM } from '$/services/utils';

const validate = (startPrice: number, value: string) => {
    if (value === '') {
        return true;
    }

    return Number(value) <= MAX_SUM && Number(value) >= startPrice / WAVES_DECIMALS;
};

type TUseMakeBid = {
    disabled: boolean;
    invalid: boolean;
    bid: string;
    setBid: (event: SyntheticEvent<HTMLInputElement>) => void;
};

const useMakeBid = (): TUseMakeBid => {
    const { nftId } = useParams<{ nftId: string }>();

    const [bid, setBid] = useState('');
    const [invalid, setInvalid] = useState(false);

    const { data: { startPrice = 0 } = {} } = useDuckDetails(nftId);

    const handleChange = useEffectiveCallback(({ currentTarget: { value } }) => {
        const isInvalid = !validate(startPrice, value);

        setInvalid(isInvalid);
        setBid(value);
    });

    return {
        bid,
        disabled: invalid || !bid.length,
        invalid,
        setBid: handleChange,
    };
};

export default useMakeBid;
