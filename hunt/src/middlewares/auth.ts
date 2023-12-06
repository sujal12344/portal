import { binary, schemas } from '@waves/marshall';
import { address, concat, stringToBytes, verifySignature } from '@waves/ts-lib-crypto';

import type { IAuthorization } from '../config/types';
import { AuthorizationException, RequestException } from '../structures/exceptions';
import { isAddress } from '../domain/guards';
import { getAuthParams } from '../domain/auth';
import { middleware } from '../domain/server-helpers';
import adminService from '../AdminService';
import cheatsDetectionService from '../CheatsDetectionService';
import { isProdEnv } from '../utils';
import apiService from '../ApiService';
const serializerFromSchema = binary.serializerFromSchema(schemas.txFields.data[1]);

export const validateAuthorization = (userAddress: string, authorization: IAuthorization) => {
    if (!authorization.publicKey) {
        throw new AuthorizationException('Unauthorized', 'publicKey is required');
    }
    if (!authorization.signature) {
        throw new AuthorizationException('Unauthorized', 'signature is required');
    }
    if (!authorization.timestamp) {
        throw new AuthorizationException('Unauthorized', 'timestamp is required');
    }
    const addressFromPublicKey = address({ publicKey: authorization.publicKey });
    const data = [
        { type: 'string', key: 'address', value: userAddress },
        { type: 'integer', key: 'ts', value: parseInt(authorization.timestamp) },
    ];

    const authDataStringV1 = concat([255, 255, 255, 1], stringToBytes(JSON.stringify(data)));
    const authDataStringV2 = concat([255, 255, 255, 2], serializerFromSchema(data));
    return (
        addressFromPublicKey === userAddress &&
        (verifySignature(authorization.publicKey, authDataStringV1, authorization.signature) ||
            verifySignature(authorization.publicKey, authDataStringV2, authorization.signature))
    );
};

export const checkAuthorization = <R>(userAddress: string, auth: IAuthorization): void => {
    if (!validateAuthorization(userAddress, auth)) {
        throw new AuthorizationException(
            'Forbidden',
            'Looks like you have signed using different seed than the one you have logged in',
        );
    }
};

export const authGuardMiddleware = middleware((context) => {
    const { publicKey, signature, timestamp } = getAuthParams(context);

    if (!publicKey) {
        throw new AuthorizationException('Forbidden', 'Public key is not defined, authGuardMiddleware');
    }
    checkAuthorization(address({ publicKey }), { publicKey, signature, timestamp });
    return context;
});

export const playAbilityMiddleware = middleware(async (context) => {
    const auth = getAuthParams(context);
    const { publicKey } = auth;

    // TODO: This part should be deleted, when every guarded routes send auth params
    if (!publicKey) {
        return context;
    }
    const userAddress = address({ publicKey });

    checkAuthorization(userAddress, auth);

    const canAddressPlay = await cheatsDetectionService.canAddressPlay(userAddress);

    if (!canAddressPlay) {
        throw new AuthorizationException(
            'Forbidden',
            'Your account have been suspended. Please contact support for further information',
        );
    }

    return context;
});

export const antiCheatGuardMiddleware = middleware(async (context) => {
    const auth = getAuthParams(context);
    const { publicKey } = auth;

    // TODO: This part should be deleted, when every guarded routes send auth params
    if (!publicKey) {
        return context;
    }
    const userAddress = address({ publicKey });

    if (!apiService.CheckCollectiveFarms(userAddress)) {
        checkAuthorization(userAddress, auth);
    }

    const isAddressSubmittedCheater = await cheatsDetectionService.isAddressSubmittedCheater(userAddress);

    if (isAddressSubmittedCheater) {
        throw new AuthorizationException(
            'Forbidden',
            'Your account have been suspended. Please contact support for further information',
        );
    }

    return context;
});

export const adminAuthGuardMiddleware = middleware(async (context, res) => {
    console.log('huntadminAuthGuardMiddleware', context);
    console.log('huntadminAuthGuardMiddleware query', context.query);
    const auth = getAuthParams(context);
    const { publicKey } = auth;

    if (!publicKey) {
        throw new AuthorizationException('Forbidden', 'Public key is not defined, adminAuthGuardMiddleware');
    }

    const isAdmin = await adminService.isAdmin(address({ publicKey }));

    if (!isAdmin) {
        throw new AuthorizationException('Unauthorized', 'Only admins can use this');
    }

    return authGuardMiddleware(context, res);
});

export const addressGuardMiddleware = middleware<{ address: string }>((context) => {
    const { address } = context.params;

    if (!isAddress(address)) {
        throw new RequestException('Bad Request', `${address} is not a valid mainnet address`);
    }
    return context;
});
