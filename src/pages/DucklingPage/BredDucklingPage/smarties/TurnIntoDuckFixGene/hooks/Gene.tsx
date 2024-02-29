import React from 'react';
import cn from 'classnames';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import classes from './Modal.module.css';

interface Props {
    chosen: boolean;
    gene: string;
    position: number;
    onClick: (position: number, parent: number) => void;
    parent: number;
}

const Gene = ({ gene, position, chosen, onClick, parent }: Props): JSX.Element => {
    const clickHandler = useEffectiveCallback(() => {
        onClick(position, parent);
    });

    return (
        <button className={cn(classes.gene, { [classes.chosen]: chosen })} type="button" onClick={clickHandler}>
            {gene}
        </button>
    );
};

export default Gene;
