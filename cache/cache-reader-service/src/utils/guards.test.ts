import { exists, isAddress } from './guards';

describe('exists', () => {
    it('should return true when value is not undefined, null, void, or never', () => {
        expect(exists(0)).toBe(true);
        expect(exists('')).toBe(true);
        expect(exists(false)).toBe(true);
    });

    it('should return false when value is undefined, null, void, or never', () => {
        expect(exists(undefined)).toBe(false);
        expect(exists(null)).toBe(false);
        expect(exists(void 0)).toBe(false);
    });
});

describe('isAddress', () => {
    it('should return true when address starts with "3P", "3M", or "3N"', () => {
        expect(isAddress('3Pabc')).toBe(true);
        expect(isAddress('3Mxyz')).toBe(true);
        expect(isAddress('3N123')).toBe(true);
    });

    it('should return false when address does not start with "3P", "3M", or "3N"', () => {
        expect(isAddress('abc')).toBe(false);
        expect(isAddress('xyz')).toBe(false);
        expect(isAddress('123')).toBe(false);
    });
});
