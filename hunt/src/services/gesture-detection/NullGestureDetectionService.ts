/* eslint-disable @typescript-eslint/no-unused-vars */
import type IGestureDetectionService from './inteface';

class NullGestureDetectionService implements IGestureDetectionService {
    init() {
        return Promise.resolve();
    }

    checkLiveness(address) {
        return Promise.resolve({ status: 'ok' as const });
    }

    detectGesture(image) {
        return Promise.resolve('');
    }

    verifyLiveness(address, screenshot, hadSalt) {
        return Promise.resolve({ status: 'ok' as const });
    }
}

export default NullGestureDetectionService;
