/* eslint-disable @typescript-eslint/no-explicit-any */
import Swal, { SweetAlertOptions, SweetAlertResult } from 'sweetalert2';

export const sweetSuccess = <T = any>(
    options: SweetAlertOptions,
): Promise<SweetAlertResult<T extends Promise<infer U> ? U : T>> =>
    Swal.fire<T>({
        ...options,
        icon: 'success',
    });

export const sweetError = <T = any>(
    options: SweetAlertOptions,
): Promise<SweetAlertResult<T extends Promise<infer U> ? U : T>> =>
    Swal.fire<T>({
        ...options,
        icon: 'error',
    });

export const sweetWarning = <T = any>(
    options: SweetAlertOptions,
): Promise<SweetAlertResult<T extends Promise<infer U> ? U : T>> =>
    Swal.fire<T>({
        ...options,
        icon: 'warning',
    });
