export const getEnv = () =>
    // @ts-ignore
    import.meta.env?.VITE_ENV_TYPE ||
    // @ts-ignore
    import.meta.env?.VITE_NODE_ENV ||
    process.env.ENV_TYPE ||
    process.env.NODE_ENV ||
    'production';
