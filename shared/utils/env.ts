export const getEnv = () =>
    // @ts-ignore
    import.meta.env?.VITE_ENV_TYPE ||
    // @ts-ignore
    import.meta.env?.VITE_NODE_ENV ||
    process.env.ENV_TYPE ||
    process.env.NODE_ENV ||
    'production';

export const isDevEnv = () => isDevOnlyEnv() || isTestOnlyEnv();

export const isDevOnlyEnv = () => getEnv() === 'development';

export const isTestOnlyEnv = () => getEnv() === 'test';
