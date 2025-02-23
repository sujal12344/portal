//import * as env from './env';
import { isDevEnv, isDevOnlyEnv, isTestOnlyEnv } from './env';
jest.mock('./getEnv', () => ({
    getEnv: () => 'development',
}));

describe('getEnv', () => {
    it('Should return correct boolean based on development', () => {
        expect(isDevEnv()).toBe(true);
        expect(isDevOnlyEnv()).toBe(true);
        expect(isTestOnlyEnv()).toBe(false);
    });
});
