import * as uws from 'uWebSockets.js';

import { bodyExtractor } from '../domain/server-helpers';
import { RequestException } from '../structures/exceptions';
import { ParamContext } from '../types';
import { log } from '../utils';
/* eslint-disable @typescript-eslint/no-explicit-any */
export const jsonBodyParser =
    <T extends Record<string, any>>() =>
    async <C extends ParamContext>(context: C, res: uws.HttpResponse): Promise<C & { body: T }> => {
        const buffer = await bodyExtractor(res);

        try {
            return { ...context, body: JSON.parse(buffer as unknown as any) };
        } catch (e) {
            log('[ERROR][PARSE JSON BODY]', e);
            throw new RequestException('Bad Request', e?.message?.toString(), { origin: e });
        }
    };
