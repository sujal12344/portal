import { getPrice } from './index';
//We mock the getEnv function to return 'development' so that the test can run without the vite variables being triggered
jest.mock('../../../shared/utils/getEnv', () => ({
    getEnv: () => 'development',
}));

describe('getPrice', () => {
    it('should return an empty string if price is not provided', () => {
        expect(getPrice()).toBe('');
    });

    it('should return the formatted price with the correct asset name', () => {
        expect(getPrice(100000000, true)).toBe('1.000 EGG');
        expect(getPrice(500000, false, 2)).toBe('0.01 WAVES');
    });

    it('should return the formatted price in thousands if rounding is enabled', () => {
        expect(getPrice(100000000000, true, 3, true)).toBe('1.0K EGG');
        expect(getPrice(550000000000, false, 2, true)).toBe('5.5K WAVES');
    });
});
import { getSellAssetName } from './index';

describe('getSellAssetName', () => {
    it('should return "EGG" if eggSell is true', () => {
        expect(getSellAssetName(true)).toBe('EGG');
    });

    it('should return "WAVES" if eggSell is false', () => {
        expect(getSellAssetName(false)).toBe('WAVES');
    });

    it('should return "WAVES" if eggSell is undefined', () => {
        expect(getSellAssetName(undefined)).toBe('WAVES');
    });
});
