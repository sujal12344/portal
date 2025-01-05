import { isDevEnv } from '$shared/utils';

const TEST = 'waves_ducks_test';

export const isTest = (): boolean => isDevEnv() || localStorage.getItem(TEST) != null;
