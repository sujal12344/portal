import {
    address,
    concat,
    address as decodeAddress,
    stringToBytes,
    verifySignature,
    MAIN_NET_CHAIN_ID,
    TEST_NET_CHAIN_ID,
} from '@waves/ts-lib-crypto';
import { verifyCustomData } from '@waves/waves-transactions';
import type { Handler, NextFunction, Request, Response } from 'express';

import { SESSION_TTL } from '$shared/constants';

import adminService from '../services/AdminService';

const authGuard = <T>(req: Request<T>, res: Response, next: NextFunction): any => {
    const { s: signature, k: publicKey, t } = req.query as any;
    if (!signature || !publicKey) {
        res.status(401);
        res.json({ error: 'auth.required' });
        return;
    }

    const address = verifyAuthentication(signature, publicKey, t);
    if (address) {
        // eslint-disable-next-line no-param-reassign
        res.locals.address = address;
        return next();
    }

    res.status(401);
    res.json({ error: 'auth.invalid_data' });
};

export const optionalAuthGuard: Handler = (req, res, next) => {
    const { s: signature, k: publicKey, address } = req.query as any;

    if (address && (!signature || !publicKey)) {
        // eslint-disable-next-line no-param-reassign
        res.locals.address = address;
        return next();
    }

    return authGuard(req, res, next);
};

export const adminHuntAuthGuard = async <T>(req: Request<T>, res: Response, next: NextFunction): Promise<any> => {
    const { k: publicKey, s, t } = req.query as any;

    const isAdmin = await adminService.isHuntAdmin(address({ publicKey }), {
        s,
        t,
        k: publicKey,
    });

    if (isAdmin) {
        return authGuard(req, res, next);
    }

    return res.status(403).json({
        code: 403,
        message: 'Only admins can use this',
    });
};

export default authGuard;

export function verifyAuthentication(signature: string, publicKey: string, ts: string): string | null {
    const timestamp = Number(ts);
    if (timestamp + SESSION_TTL < Date.now()) return null;
    const char =
        process.env.NODE_ENV === 'production' || process.env.LOCAL_PROD ? MAIN_NET_CHAIN_ID : TEST_NET_CHAIN_ID;
    const address = decodeAddress({ publicKey }, char);
    const data = [
        { type: 'string', key: 'address', value: address },
        { type: 'integer', key: 'ts', value: timestamp },
    ];
    const messageBytes = stringToBytes(JSON.stringify(data));
    const authDataString = concat([255, 255, 255, 1], messageBytes);
    console.log('authDataString', authDataString, messageBytes, address, publicKey);
    if (
        verifyCustomData({
            // KEEPERHUIPER
            version: 2,
            signature,
            publicKey,
            data,
        } as any)
    ) {
        return address;
    }
    return verifySignature(publicKey, authDataString, signature) ? address : null;
}
