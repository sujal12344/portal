export interface SwalWrapperInterface {
    title?: string;
    content?: JSX.Element;
    type?: string;
    icon?: string;
    buttons?: {
        confirm?: {
            text?: string;
            value?: boolean;
            visible?: boolean;
            className?: string;
            closeModal?: boolean;
        };
        cancel?: {
            text?: string;
            value?: null;
            visible?: boolean;
            className?: string;
            closeModal?: boolean;
        };
    };
    className?: 'swal-modal-footer-blue-center' | string;
}

export interface SwalWrapperExtendedInterface extends SwalWrapperInterface {}

export enum SwalType {
    Simple = 'simple',
    ClaimLoader = 'claimLoader',
    RequestNumber = 'requestNumber',
}
