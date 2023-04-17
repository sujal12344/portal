import React, { ReactNode, useEffect } from 'react';

import { useToggleOpen } from '$/hooks/useToggleOpen';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import Icon from '$/components/common/Icon';
import Title from '$/components/common/Title';
import Text from '$/components/common/Text';
import close from '$/assets/sprite/close.svg';

import classes from './BottomDialog.module.css';

interface Props {
    title: string;
    subtitle?: string;
    onClose?: () => void;
    children: ReactNode | ReactNode[];
}

const BottomDialog = ({ title, subtitle, onClose, children }: Props): JSX.Element | null => {
    const { ref, isOpen, setOpen } = useToggleOpen((opened) => {
        if (!opened) {
            onClose?.();
        }
    });
    const closeDialog = useEffectiveCallback(() => {
        setOpen(false);
        onClose?.();
    });

    useEffect(() => {
        setOpen(true);
    }, [setOpen]);

    if (!isOpen) {
        return null;
    }

    return (
        <div ref={ref} className={classes.root}>
            <button type="button" className={classes.closeButton} onClick={closeDialog}>
                <Icon item={close} />
            </button>
            <Title as="h4" size="h2" className={classes.title}>
                {title}
            </Title>
            {subtitle && (
                <Text as="p" size="small">
                    {subtitle}
                </Text>
            )}
            <div className={classes.content}>{children}</div>
        </div>
    );
};

export default BottomDialog;
