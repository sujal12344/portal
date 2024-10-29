import cn from 'classnames';
import React from 'react';

import Text from '$/components/common/Text';

import classes from './BottomDialogButton.module.css';

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    title: string;
    className?: string;
}

const BottomDialogButton = ({ title, className, disabled, ...props }: Props): JSX.Element => (
    <button
        type="button"
        className={cn(classes.button, disabled && classes.disabled, className)}
        disabled={disabled}
        {...props}
    >
        <Text className={classes.buttonText}>{title}</Text>
    </button>
);

export default BottomDialogButton;
