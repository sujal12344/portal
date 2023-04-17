import { RefObject, SyntheticEvent, useRef } from 'react';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';

export interface UseRangeWithInputReturnType {
    rangeRef: RefObject<HTMLInputElement>;
    inputRef: RefObject<HTMLInputElement>;
    onInputChange: (e: SyntheticEvent<HTMLInputElement>) => void;
    onRangeChange: (e: SyntheticEvent<HTMLInputElement>) => void;
}

export interface UseRangeWithInput {
    (
        onChange?: (e: SyntheticEvent<HTMLInputElement>) => void,
        formatInput?: (value: string) => string,
    ): UseRangeWithInputReturnType;
}

const useRangeWithInput: UseRangeWithInput = (onChange, formatInput = (val) => val) => {
    const rangeRef = useRef<HTMLInputElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const onInputChange = useEffectiveCallback((e: SyntheticEvent<HTMLInputElement>) => {
        if (rangeRef.current) {
            rangeRef.current.value = e.currentTarget.value;
        }

        onChange?.(e);
    });

    const onRangeChange = useEffectiveCallback((e: SyntheticEvent<HTMLInputElement>) => {
        if (inputRef.current) {
            inputRef.current.value = formatInput(e.currentTarget.value);
        }

        onChange?.(e);
    });

    return {
        rangeRef,
        onRangeChange,
        inputRef,
        onInputChange,
    };
};

export default useRangeWithInput;
