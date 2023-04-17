import { useCallback, useEffect, useRef, useState } from 'react';

import useEffectiveCallback from './useEffectiveCallback';

export const useSwitch = (defaultValue: boolean): [flag: boolean, turnOn: () => void, turnOff: () => void] => {
    const [currentState, doSwitch] = useState(defaultValue);
    const turnOn = useEffectiveCallback(() => doSwitch(true));
    const turnOff = useEffectiveCallback(() => doSwitch(false));

    return [currentState, turnOn, turnOff];
};

export const useToggle = (defaultValue: boolean): [flag: boolean, toggle: () => void] => {
    const [currentState, setState] = useState(defaultValue);
    const toggle = useCallback(() => setState((value) => !value), []);

    return [currentState, toggle];
};

export const useStateChange = <T>(state: T, onChange: (currentState: T, previousState: T) => void): void => {
    const previousState = useRef(state);

    const stateChangeWrapper = useEffectiveCallback(() => onChange(state, previousState.current));

    useEffect(() => {
        stateChangeWrapper();
        previousState.current = state;
    }, [state, stateChangeWrapper]);
};
