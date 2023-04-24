import cn from 'classnames';
import { ChangeEvent, useRef, useCallback } from 'react';

import Text from '$/components/common/Text';

import st from './CryptoInput.module.scss';

interface Props {
    count: string | number;
    onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
    label?: string;
    isSelectOnClick?: boolean;
    isEditable?: boolean;
    isActive?: boolean;
    className?: string;
    suffix?: JSX.Element;
}

const CryptoInput = ({
    count,
    onChange,
    label,
    isEditable,
    isActive,
    isSelectOnClick,
    className,
    suffix,
}: Props): JSX.Element => {
    const inputRef = useRef<HTMLInputElement>(null);

    const handleCountContainerClick = useCallback(() => {
        inputRef.current?.focus();

        if (isSelectOnClick) {
            inputRef.current?.select();
        }
    }, [isSelectOnClick]);

    return (
        <div className={cn(st.container, { [st.active]: isActive, [st.editable]: isEditable }, className)}>
            <div role="none" className={st.countContainer} onClick={handleCountContainerClick}>
                {label && (
                    <Text transparent as="p" size="small">
                        {label}
                    </Text>
                )}
                <div className={st.inputContainer}>
                    <input
                        lang="en"
                        type="number"
                        min={0}
                        ref={inputRef}
                        className={st.input}
                        disabled={!isEditable}
                        value={count}
                        onChange={onChange}
                    />
                    <div>{suffix}</div>
                </div>
            </div>
        </div>
    );
};

export default CryptoInput;
