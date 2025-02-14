import { ReactNode } from 'react';

// Not needed anymore
// type TSwalButton = {
//     className?: string;
//     closeModal?: boolean;
//     text?: string;
//     value?: boolean | null;
//     visible?: boolean;
// };

export type TSwalOptions = {
    showCancelButton?: boolean;
    confirmButtonText?: string;
    cancelButtonText?: string;
    icon?: 'info' | 'success' | 'warning' | 'error';
    text?: string;
    title?: string;
    content?: ReactNode;
    type?: 'info' | 'success';
    html?: JSX.Element | string;
    customClass?: {
        confirmButton?: string;
        cancelButton?: string;
    };
};
