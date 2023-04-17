import React, { ReactNode } from 'react';
import cn from 'classnames';

import classes from './ProfileBlock.module.css';

interface Props {
    fullWidth?: boolean;
    children: ReactNode | ReactNode[];
}

const ProfileBlock = ({ fullWidth, children }: Props): JSX.Element => (
    <div className={cn(classes.root, { [classes.root]: fullWidth })}>{children}</div>
);

export default ProfileBlock;
