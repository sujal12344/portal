import React, { ReactNode } from 'react';
import { Button } from 'reactstrap';
import cn from 'classnames';

import { noop } from '$shared/utils';

interface Props {
    color?: 'primary' | 'secondary';
    onClick?: () => void;
    disabled?: boolean;
    children: ReactNode;
}

const classes = {
    primary: '',
    secondary: 'price-card__button-gray',
};

const ActionButton = ({ color = 'primary', onClick = noop, disabled = false, children }: Props): JSX.Element => (
    <div className="price-card__button-container">
        <Button className={cn('price-card__button', classes[color])} onClick={onClick} disabled={disabled}>
            {children}
        </Button>
    </div>
);

export default ActionButton;
