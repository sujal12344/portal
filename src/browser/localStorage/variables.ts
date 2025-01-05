import { isDevEnv } from '$shared/utils';

const TEST = 'waves_ducks_test';

// eslint-disable-next-line import/prefer-default-export
export const isTest = (): boolean => isDevEnv() || localStorage.getItem(TEST) != null;
