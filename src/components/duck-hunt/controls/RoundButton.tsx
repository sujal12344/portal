import React, { ForwardedRef, forwardRef, ReactNode, PointerEvent, useCallback } from 'react';

import { noop } from '$shared/utils';

import RoundControl from './RoundControl';

interface Props {
    onClick: (e: PointerEvent<HTMLButtonElement>) => void;
    textColor?: 'grayWhite' | 'yellow';
    disabled?: boolean;
    icon: ReactNode;
    title?: ReactNode;
}

const RoundButton = (
    { icon, onClick, textColor = 'yellow', disabled, title }: Props,
    ref: ForwardedRef<HTMLButtonElement>,
): JSX.Element => {
    const ImageWrapper = useCallback(
        // eslint-disable-next-line react/no-unused-prop-types
        ({ className, children }: { className: string; children: ReactNode }) => (
            <button ref={ref} type="button" className={className} onClick={disabled ? noop : onClick}>
                {children}
            </button>
        ),
        [disabled, onClick, ref],
    );

    return (
        <RoundControl
            icon={icon}
            textColor={textColor}
            ImageWrapperComponent={ImageWrapper}
            disabled={disabled}
            title={title}
        />
    );
};

export default forwardRef(RoundButton);
