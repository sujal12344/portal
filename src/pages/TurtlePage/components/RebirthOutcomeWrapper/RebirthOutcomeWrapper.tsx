import React, { type ReactNode } from 'react';
import cn from 'classnames';

import classes from './RebirthOutcomeWrapper.module.css';

interface Props {
    row?: boolean;
    children: ReactNode;
}

const RebirthOutcomeWrapper = (props: Props): JSX.Element => {
    const { row, children } = props;

    return <div className={cn(classes.root, { [classes.row]: row })}>{children}</div>;
};

export default RebirthOutcomeWrapper;
