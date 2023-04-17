import type { IDateParams, IAuthorization } from '../config/types';
import type { ParamContext } from '../types';

export const getDateParams = (context: ParamContext): IDateParams => ({
    from: context.query.get('from') ?? undefined,
    to: context.query.get('to') ?? undefined,
});

export const getAuthParams = (context: ParamContext): IAuthorization => ({
    publicKey: context.query.get('k') ?? undefined,
    signature: context.query.get('s') ?? undefined,
    timestamp: context.query.get('t') ?? undefined,
});
