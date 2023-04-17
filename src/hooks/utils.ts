import { Dispatch, SetStateAction, useState } from 'react';

import useEffectiveCallback from './useEffectiveCallback';

// eslint-disable-next-line import/prefer-default-export
export const useToggleState = (
    initial: boolean,
): [boolean, () => void, () => void, Dispatch<SetStateAction<boolean>>] => {
    const [flag, setFlag] = useState(initial);

    const toggleOn = useEffectiveCallback(() => setFlag(true));
    const toggleOff = useEffectiveCallback(() => setFlag(false));

    return [flag, toggleOn, toggleOff, setFlag];
};
