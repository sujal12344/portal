import { binary, schemas } from '@waves/marshall';
import { address, concat, stringToBytes, verifySignature } from '@waves/ts-lib-crypto';

import adminService from '../AdminService';
import apiService from '../ApiService';
import cheatsDetectionService from '../CheatsDetectionService';
import type { IAuthorization } from '../config/types';
import { getAuthParams } from '../domain/auth';
import { isAddress } from '../domain/guards';
import { middleware } from '../domain/server-helpers';
import { AuthorizationException, RequestException } from '../structures/exceptions';
import { isStageEnv } from '../utils/env';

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
    const networkByte = isStageEnv() ? 'T' : 'W';
    const addressFromPublicKey = address({ publicKey: authorization.publicKey }, networkByte);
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

    // Use the same network byte as in admin check
    const networkByte = isStageEnv() ? 'T' : 'W';
    checkAuthorization(address({ publicKey }, networkByte), { publicKey, signature, timestamp });
    return context;
});

export const playAbilityMiddleware = middleware(async (context) => {
    const auth = getAuthParams(context);
    const { publicKey } = auth;

    // TODO: This part should be deleted, when every guarded routes send auth params
    if (!publicKey) {
        return context;
    }
    // Use the same network byte as in other checks
    const networkByte = isStageEnv() ? 'T' : 'W';
    const userAddress = address({ publicKey }, networkByte);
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
    const auth = getAuthParams(context);
    const { publicKey } = auth;

    if (!publicKey) {
        throw new AuthorizationException('Forbidden', 'Public key is not defined, adminAuthGuardMiddleware');
    }

    // Determine network based on NODE_ENV - use testnet for non-production environments
    const networkByte = isStageEnv() ? 'T' : 'W';

    const isAdmin = await adminService.isAdmin(address({ publicKey }, networkByte));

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
