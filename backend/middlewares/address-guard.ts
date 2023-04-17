import type { Request, Response, NextFunction } from 'express';

import { isAddress } from '$shared/domain/guards';

const addressGuard = <T extends { address: addressId }>(req: Request<T>, res: Response, next: NextFunction): void => {
    const { address } = req.params;

    if (isAddress(address)) {
        return next();
    }
    res.status(400).json({
        error: 'Expected address',
    });
};

export default addressGuard;
