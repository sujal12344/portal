import { IncomingMessage } from 'http';
import * as uws from 'uWebSockets.js';

import { ONE_SECOND } from '../constants';
import RequestContext from '../structures/RequestContext';
import { AbortException, RequestException } from '../structures/exceptions';
import { Context, ParamContext, RouteHandler, RouteMiddleware, RouteParameters } from '../types';
import { log } from '../utils';

type UwsHandler = (res: uws.HttpResponse, req: uws.HttpRequest) => void;

export const bodyExtractor = async <C extends ParamContext>(res: uws.HttpResponse): Promise<Buffer> => {
    if (res.extractedBody) {
        return res.extractedBody;
    }
    return new Promise<Buffer>((resolve, reject) => {
        let buffer: Buffer;
        let timerId: NodeJS.Timer;

        const resolveResult = () => {
            if (buffer) {
                res.extractedBody = buffer;
                resolve(buffer);
                clearTimeout(timerId);
            } else {
                log('[ERROR][EXTRACT BODY]');
                reject(new RequestException('Bad Request', 'Could not extract body'));
            }
        };
        timerId = setTimeout(resolveResult, 6 * ONE_SECOND);

        res.onData((ab, isLast) => {
            const chunk = Buffer.from(ab);
            const buffers = buffer ? [buffer, chunk] : [chunk];
            buffer = Buffer.concat(buffers.map((b) => Uint8Array.from(b)));
            clearTimeout(timerId);

            if (isLast) {
                resolveResult();
            } else {
                clearTimeout(timerId);
                timerId = setTimeout(resolveResult, 6 * ONE_SECOND);
            }
        });

        res.onAborted(() => {
            clearTimeout(timerId);
            reject(new AbortException());
        });
    });
};
//eslint-disable-next-line @typescript-eslint/no-explicit-any
export function jsonResponse(status: string, result: Record<string, any>): (response: uws.HttpResponse) => void;
//eslint-disable-next-line @typescript-eslint/no-explicit-any
export function jsonResponse(status: string, result: Record<string, any>, res: uws.HttpResponse): void;
//eslint-disable-next-line @typescript-eslint/no-explicit-any
export function jsonResponse(status: string, result: Record<string, any>, res?: uws.HttpResponse) {
    const createResponse = (response: uws.HttpResponse) => {
        if (!response.aborted) {
            response.writeStatus(status).writeHeader('Content-Type', 'application/json').end(JSON.stringify(result));
        }
    };
    return res ? createResponse(res) : createResponse;
}
//eslint-disable-next-line @typescript-eslint/no-explicit-any
export const errorResponse = (error: any) =>
    jsonResponse(error?.status ?? '500 Internal Server Error', {
        code: error?.status ? parseInt(error?.status) : 500,
        message: error?.message?.toString() ?? 'Unknown error',
        layer: error?.layer ?? 'hunt',
        origin: error?.origin?.toJSON?.() ?? error?.origin ?? { message: error?.message, stack: error?.stack },
    });

const jpeg = (status: string, res: uws.HttpResponse): uws.HttpResponse =>
    res.writeStatus(status).writeHeader('Content-Encoding', 'image/jpeg').writeHeader('Content-Type', 'base64');

export const imageResponse = (status: string, result?: string) => (res: uws.HttpResponse) => {
    if (res.aborted) {
        return;
    }

    jpeg(status, res).end(result);
};

export const imageStreamResponse = (stream: IncomingMessage) => (res: uws.HttpResponse) => {
    if (stream.statusCode == 200) {
        jpeg('200 OK', res);

        stream.on('data', (data) => res.write(data));
        stream.on('end', () => res.end());

        return;
    }
    if (stream.statusCode == 404) {
        jpeg('404 Not Found', res).end('');
        return;
    }

    jpeg('500 Internal Server Error', res).end('');
};

export const middleware = <P>(
    cb: <C extends ParamContext<P>>(context: C, res: uws.HttpResponse) => Promise<C | void> | C | void,
): (<C extends ParamContext<P>>(context: C, res: uws.HttpResponse) => Promise<C | void> | C | void) => {
    return async (context, res) => {
        try {
            return await cb(context, res);
        } catch (e) {
            console.error(e);
            errorResponse(e)(res);
        }
    };
};

function handleRoute<R extends string>(route: R, ...handlers: Array<RouteMiddleware<R> | RouteHandler<R>>): UwsHandler {
    return async (res, req) => {
        res.onAborted(() => {
            res.aborted = true;
        });
        const filteredHandlers = handlers.filter((h) => !!h);
        const lastHandler = filteredHandlers.pop() as RouteHandler<R>;
        let context: Context<R> | void = new RequestContext(route, req);
        await bodyExtractor(res);

        try {
            for (const handler of filteredHandlers as Array<RouteMiddleware<R>>) {
                context = await handler(context, res);
                if (!context) {
                    return;
                }
            }
            await lastHandler(context, res, (resolveFunction) => {
                if (res.aborted) {
                    return;
                }
                resolveFunction(res);
            });
        } catch (e) {
            if (res.aborted) {
                return;
            }
            console.error(e);
            errorResponse(e)(res);
        }
    };
}

export const createServer = () => {
    let app = uws.App();

    function get<R extends string, C1 extends ParamContext<RouteParameters<R>>, C2 extends C1>(
        route: R,
        handler: RouteHandler<R, C1, C2>,
    ): void;
    function get<R extends string, C1 extends ParamContext<RouteParameters<R>>, C2 extends C1, C3 extends C2>(
        route: R,
        middleware: RouteMiddleware<R, C1, C2>,
        finalHandler: RouteHandler<R, C2, C3>,
    ): void;
    function get<
        R extends string,
        C1 extends ParamContext<RouteParameters<R>>,
        C2 extends C1,
        C3 extends C2,
        C4 extends C3,
    >(
        route: R,
        middleware1: RouteMiddleware<R, C1, C2>,
        middleware2: RouteMiddleware<R, C2, C3>,
        finalHandler: RouteHandler<R, C3, C4>,
    ): void;
    function get<R extends string>(route: R, ...handlers: Array<RouteMiddleware<R> | RouteHandler<R>>): void {
        app = app.get(route, handleRoute(route, ...handlers));
    }

    function post<R extends string, C1 extends ParamContext<RouteParameters<R>>, C2 extends C1>(
        route: R,
        handler: RouteHandler<R, C1, C2>,
    ): void;
    function post<R extends string, C1 extends ParamContext<RouteParameters<R>>, C2 extends C1, C3 extends C2>(
        route: R,
        middleware: RouteMiddleware<R, C1, C2>,
        finalHandler: RouteHandler<R, C2, C3>,
    ): void;
    function post<
        R extends string,
        C1 extends ParamContext<RouteParameters<R>>,
        C2 extends C1,
        C3 extends C2,
        C4 extends C3,
    >(
        route: R,
        middleware1: RouteMiddleware<R, C1, C2>,
        middleware2: RouteMiddleware<R, C2, C3>,
        finalHandler: RouteHandler<R, C3, C4>,
    ): void;
    function post<R extends string>(route: R, ...handlers: Array<RouteMiddleware<R> | RouteHandler<R>>): void {
        app = app.post(route, handleRoute(route, ...handlers));
    }

    function patch<R extends string, C1 extends ParamContext<RouteParameters<R>>, C2 extends C1>(
        route: R,
        handler: RouteHandler<R, C1, C2>,
    ): void;
    function patch<R extends string, C1 extends ParamContext<RouteParameters<R>>, C2 extends C1, C3 extends C2>(
        route: R,
        middleware: RouteMiddleware<R, C1, C2>,
        finalHandler: RouteHandler<R, C2, C3>,
    ): void;
    function patch<
        R extends string,
        C1 extends ParamContext<RouteParameters<R>>,
        C2 extends C1,
        C3 extends C2,
        C4 extends C3,
    >(
        route: R,
        middleware1: RouteMiddleware<R, C1, C2>,
        middleware2: RouteMiddleware<R, C2, C3>,
        finalHandler: RouteHandler<R, C3, C4>,
    ): void;
    function patch<R extends string>(route: R, ...handlers: Array<RouteMiddleware<R> | RouteHandler<R>>): void {
        app = app.patch(route, handleRoute(route, ...handlers));
    }

    function put<R extends string, C1 extends ParamContext<RouteParameters<R>>, C2 extends C1>(
        route: R,
        handler: RouteHandler<R, C1, C2>,
    ): void;
    function put<R extends string, C1 extends ParamContext<RouteParameters<R>>, C2 extends C1, C3 extends C2>(
        route: R,
        middleware: RouteMiddleware<R, C1, C2>,
        finalHandler: RouteHandler<R, C2, C3>,
    ): void;
    function put<
        R extends string,
        C1 extends ParamContext<RouteParameters<R>>,
        C2 extends C1,
        C3 extends C2,
        C4 extends C3,
    >(
        route: R,
        middleware1: RouteMiddleware<R, C1, C2>,
        middleware2: RouteMiddleware<R, C2, C3>,
        finalHandler: RouteHandler<R, C3, C4>,
    ): void;
    function put<R extends string>(route: R, ...handlers: Array<RouteMiddleware<R> | RouteHandler<R>>): void {
        app = app.put(route, handleRoute(route, ...handlers));
    }

    function del<R extends string, C1 extends ParamContext<RouteParameters<R>>, C2 extends C1>(
        route: R,
        handler: RouteHandler<R, C1, C2>,
    ): void;
    function del<R extends string, C1 extends ParamContext<RouteParameters<R>>, C2 extends C1, C3 extends C2>(
        route: R,
        middleware: RouteMiddleware<R, C1, C2>,
        finalHandler: RouteHandler<R, C2, C3>,
    ): void;
    function del<
        R extends string,
        C1 extends ParamContext<RouteParameters<R>>,
        C2 extends C1,
        C3 extends C2,
        C4 extends C3,
    >(
        route: R,
        middleware1: RouteMiddleware<R, C1, C2>,
        middleware2: RouteMiddleware<R, C2, C3>,
        finalHandler: RouteHandler<R, C3, C4>,
    ): void;
    function del<R extends string>(route: R, ...handlers: Array<RouteMiddleware<R> | RouteHandler<R>>): void {
        app = app.del(route, handleRoute(route, ...handlers));
    }

    function ws(route: string, resolver: uws.WebSocketBehavior) {
        app = app.ws(route, resolver);
    }

    const listen = (port: number, successCb: (port: number) => void) => {
        app.listen(port, successCb);
    };

    return {
        ws,
        get,
        post,
        patch,
        put,
        del,
        listen,
    };
};
