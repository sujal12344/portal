import { configService } from './ConfigService';

export const getSuffixesForKey = (key: string): Array<string> => {
    const possibleSuffixes = configService.getPossibleSuffixValues();
    const keyParts = key.split('_');

    return possibleSuffixes.filter((suffix) => {
        return keyParts.indexOf(suffix) !== -1;
    });
};
