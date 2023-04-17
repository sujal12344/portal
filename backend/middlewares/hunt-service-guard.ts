import type { NextFunction, Request, Response } from 'express';
import cors from 'cors';

import { isDevEnv } from '$shared/utils';

const huntServiceGuard = <T extends { address: addressId }>(
    req: Request<T>,
    res: Response,
    next: NextFunction,
): any => {
    if (isDevEnv()) {
        return next();
    }

    return cors({
        //        origin: ['https://staging.wavesducks.com', 'https://wavesducks.com', 'http://hunt'],
    })(req, res, next);
};

export default huntServiceGuard;
