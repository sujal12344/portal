import withReactContent from 'sweetalert2-react-content';
import Swal, { SweetAlertResult } from 'sweetalert2';
import ReCAPTCHA from 'react-google-recaptcha';
import React, { FC } from 'react';

const SwalWithReact = withReactContent(Swal);

const CaptchaModal: FC<{ onClose: (token: string | null) => void }> = ({ onClose }) => (
    <div className="captcha-modal">
        <ReCAPTCHA sitekey="6LfIgfUcAAAAAPpxoB8KdaD2EfSqYRPgQfRvg4CM" onChange={onClose} />,
    </div>
);

export default class CaptchaService {
    private static verifications: string | undefined;

    public static setVerificationToken(token: string): void {
        this.verifications = token;
    }

    public static async verifyUser(): Promise<string | void> {
        return SwalWithReact.fire({
            title: '',
            html: (
                <CaptchaModal onClose={(token) => SwalWithReact.close({ value: token } as SweetAlertResult<'html'>)} />
            ),
            showCloseButton: false,
            showLoaderOnConfirm: false,
            showConfirmButton: false,
            allowOutsideClick: false,
            customClass: {
                container: 'swal-modal-footer-blue-center',
                popup: 'pl-2 pr-2 pt-2 pb-4',
            },
        }).then((res) => (this.verifications = res.value));
    }

    public static getInvalidateVerification(): string | void {
        const verifications = this.verifications;
        this.verifications = undefined;

        return verifications;
    }

    public static getVerification(): string | void {
        return this.verifications;
    }

    public static invalidateVerification(): void {
        this.verifications = undefined;
    }
}
//
// let captchaInstance: any
//
// function getCaptcha(): Promise<any> {
//     if (captchaInstance) return Promise.resolve(captchaInstance)
//
//     return load('6LdA9vQcAAAAAMp4dFR4bIqfJIs4uxrmc3vD0Y2S', {
//         autoHideBadge: true,
//         useEnterprise: true,
//         // explicitRenderParameters: { container: captchaContainerRef.current }
//     })
// }
