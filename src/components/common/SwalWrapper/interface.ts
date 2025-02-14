export interface SwalWrapperInterface {
    title?: string;
    html?: JSX.Element | string;
    type?: string;
    icon?: string;
    showCancelButton?: boolean;
    confirmButtonText?: string;
    cancelButtonText?: string;
    customClass?: { confirmButton?: string; cancelButton?: string };
}

export interface SwalWrapperExtendedInterface extends SwalWrapperInterface {}

export enum SwalType {
    Simple = 'simple',
    ClaimLoader = 'claimLoader',
}
