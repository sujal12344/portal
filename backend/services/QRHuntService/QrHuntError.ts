import type { QR_HUNT_ERROR_CODE } from '$shared/enums';

class QrHuntError extends Error {
    code: QR_HUNT_ERROR_CODE;

    constructor(message: string, code: QR_HUNT_ERROR_CODE) {
        super(message);
        this.code = code;
    }
}

export default QrHuntError;
