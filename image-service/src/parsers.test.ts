import { parseBoolean, parseString } from './utils/parsers';
import { ParsedQs } from 'qs';

describe('parseBoolean', () => {
    const booleanCases: [input: string | ParsedQs | Array<string | ParsedQs>, expected: boolean][] = [
        ['true', true],
        ['false', false],
        ['hello', false],
        [{ key: 'value' }, false],
        [{}, false],
        [['true'], false],
        [[], false],
    ];

    it.each(booleanCases)('should return %s for %o', (input, expected) => {
        expect(parseBoolean(input)).toBe(expected);
    });
});

describe('parseString', () => {
    const stringCases: [input: string | ParsedQs | Array<string | ParsedQs>, expected: string][] = [
        ['hello', 'HELLO'],
        [{ key: 'value' }, ''],
        [['hello'], ''],
        ['', ''],
    ];

    it.each(stringCases)('should return %s for %o', (input, expected) => {
        expect(parseString(input)).toBe(expected);
    });
});
