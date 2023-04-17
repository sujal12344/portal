import { ReactNode } from 'react';

type TSwalButton = {
    className?: string;
    closeModal?: boolean;
    text?: string;
    value?: boolean | null;
    visible?: boolean;
};

export type TSwalOptions = {
    buttons?: {
        cancel?: TSwalButton;
        confirm?: TSwalButton;
    };
    icon?: 'info' | 'success' | 'warning' | 'error';
    text?: string;
    title?: string;
    content?: ReactNode;
    type?: 'info' | 'success';
};
