import React, { ReactNode } from 'react';

import classes from './DuckHuntLayout.module.css';

interface Props {
    header?: ReactNode;
    footer?: ReactNode;
    children?: ReactNode | ReactNode[];
}

const DuckHuntLayout = ({ header, footer, children }: Props): JSX.Element => (
    <div className={classes.overlay}>
        {children}
        <header className={classes.header}>{header}</header>
        <footer className={classes.footer}>{footer}</footer>
    </div>
);

export default DuckHuntLayout;
