import { useCallback, useEffect, useRef } from 'react';

import copyText from '$/browser/clipboard';

import { useSwitch } from './react';

interface UseCopyToClipboardProps {
    (args: { value: string; timeout?: number }): {
        copied: boolean;
        handleCopy: () => void;
    };
}

const useCopyToClipboard: UseCopyToClipboardProps = ({ value, timeout = 500 }) => {
    const [copied, setCopiedOn, setCopiedOff] = useSwitch(false);
    const timerId = useRef<NodeJS.Timeout>();

    const handleCopy = useCallback(() => {
        copyText(value);
        setCopiedOn();

        timerId.current = setTimeout(setCopiedOff, timeout);
    }, [value, setCopiedOff, setCopiedOn, timeout]);

    useEffect(
        () => () => {
            if (timerId.current) {
                clearTimeout(timerId.current);
            }
        },
        [],
    );

    return { copied, handleCopy };
};

export default useCopyToClipboard;
