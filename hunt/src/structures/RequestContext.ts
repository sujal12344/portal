import * as uws from 'uWebSockets.js';

import type { QueryMap, RouteParameters } from '../types';

const getParams = <R extends string = string>(route: R, req: uws.HttpRequest): RouteParameters<R> => {
    const params = {} as RouteParameters<R>;
    const match = route.match(/:(\w+)/g);

    if (!match) {
        return params;
    }

    //eslint-disable-next-line @typescript-eslint/no-explicit-any
    return match.reduce((res: any, key, i) => {
        res[key.replace(':', '')] = req.getParameter(i);
        return res;
    }, params);
};

const getQuery = (req: uws.HttpRequest): QueryMap => {
    const queryMap = req
        .getQuery()
        .split('&')
        .reduce((map: Record<string, string[]>, pair) => {
            const [key, value] = pair.split('=');
            if (!map[key]) {
                map[key] = [];
            }
            map[key].push(value);
            return map;
        }, {});

    return {
        get(key: string): string | null {
            return queryMap[key]?.[0] ?? null;
        },
        getAll(key: string): string[] {
            return queryMap[key] ?? [];
        },
    };
};

class RequestContext<R extends string = string> {
    public url: string;
    public params: RouteParameters<R>;
    public query: QueryMap;
    public headers: Map<string, string>;

    constructor(route: R, req: uws.HttpRequest) {
        const headers = new Map();
        req.forEach((key, value) => headers.set(key, value));

        this.url = req.getUrl();
        this.params = getParams(route, req);
        this.query = getQuery(req);
        this.headers = headers;
    }
}

export default RequestContext;
