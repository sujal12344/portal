import React, { FC } from 'react';
import cn from 'classnames';

interface IProps {
    noRightMargin?: boolean;
    unwrap?: boolean;
    className?: string;
    style?: Record<string, unknown>;
}

/**
 * Wrapper element for template content
 */
const ContentWrapper: FC<IProps> = ({ noRightMargin, unwrap, className, style, children }) => (
    <div className={cn('content-wrapper', { 'no-right-margin': noRightMargin }, className)} style={style}>
        {unwrap ? <div className="unwrap">{children}</div> : children}
    </div>
);

export default ContentWrapper;
