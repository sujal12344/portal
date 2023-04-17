import type { IAppInfo } from '../config/types';
import type { ParamContext } from '../types';

export const getAppVersion = (context: ParamContext): IAppInfo => {
    const appVersion = context.headers.get('app-version');
    const platform = context.headers.get('platform');

    return { appVersion, platform };
};
