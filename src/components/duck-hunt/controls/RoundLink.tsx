import React, { ForwardedRef, forwardRef, ReactNode, useCallback } from 'react';
import { Link } from 'react-router-dom';

import RoundControl from './RoundControl';

interface Props {
    to: string;
    icon: ReactNode;
    textColor?: 'grayWhite' | 'yellow';
    disabled?: boolean;
    title?: ReactNode;
}

const RoundLink = (
    { icon, to, textColor = 'yellow', title, disabled }: Props,
    ref: ForwardedRef<HTMLAnchorElement>,
): JSX.Element => {
    const ImageWrapper = useCallback(
        // eslint-disable-next-line react/no-unused-prop-types
        ({ className, children }: { className: string; children: ReactNode }) => (
            <Link ref={ref} to={to} className={className}>
                {children}
            </Link>
        ),
        [to, ref],
    );

    return (
        <RoundControl
            icon={icon}
            ImageWrapperComponent={ImageWrapper}
            title={title}
            textColor={textColor}
            disabled={disabled}
        />
    );
};

export default forwardRef(RoundLink);
