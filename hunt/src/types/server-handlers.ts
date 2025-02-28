import * as uws from 'uWebSockets.js';

export interface ParamsDictionary {
    [key: string]: string;
}

type RemoveTail<S extends string, Tail extends string> = S extends `${infer P}${Tail}` ? P : S;
type GetRouteParameter<S extends string> = RemoveTail<
    RemoveTail<RemoveTail<S, `/${string}`>, `-${string}`>,
    `.${string}`
>;

export type RouteParameters<Route extends string> = string extends Route
    ? ParamsDictionary
    : Route extends `${string}(${string}`
      ? ParamsDictionary
      : Route extends `${string}:${infer Rest}`
        ? (GetRouteParameter<Rest> extends never
              ? ParamsDictionary
              : GetRouteParameter<Rest> extends `${infer ParamName}?`
                ? { [P in ParamName]?: string }
                : { [P in GetRouteParameter<Rest>]: string }) &
              (Rest extends `${GetRouteParameter<Rest>}${infer Next}` ? RouteParameters<Next> : unknown)
        : // eslint-disable-next-line @typescript-eslint/no-empty-object-type
          {};

export type QueryMap = {
    get(key: string): string | null;
    getAll(key: string): string[];
};

export type ParamContext<Params extends RouteParameters<''> = RouteParameters<''>> = {
    url: string;
    params: Params;
    query: QueryMap;
    headers: Map<string, string>;
};

export type Context<R extends string = string> = ParamContext<RouteParameters<R>>;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export type RouteHandler<R extends string, C extends Context<R> = Context<R>, NC extends C = C> = (
    context: C,
    res: uws.HttpResponse,
    resolve: (resolver: (res: uws.HttpResponse) => void) => void,
) => void;

export type RouteMiddleware<R extends string, C extends Context<R> = Context<R>, NC extends C = C> = (
    context: C,
    res: uws.HttpResponse,
) => Promise<NC | void> | NC | void;
