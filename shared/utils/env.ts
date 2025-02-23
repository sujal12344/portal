import { getEnv } from './getEnv';

export const isDevEnv = () => isDevOnlyEnv() || isTestOnlyEnv();

export const isDevOnlyEnv = () => getEnv() === 'development';

export const isTestOnlyEnv = () => getEnv() === 'test';

export { getEnv } from './getEnv';
