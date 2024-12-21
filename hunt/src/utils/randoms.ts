import { sha256 } from '@waves/ts-lib-crypto';

import type { BlockHeader } from '../types';

export const Uint8ToInteger = (Uint8Arr: Uint8Array, offset: number) => {
    // let length = Uint8Arr.length - offset;
    const buffer = Buffer.from(Uint8Arr.slice(offset, Uint8Arr.length - 1));
    return buffer.readUIntBE(0, 6);
};

export const getRandomValue = (userEntropy: string, entropyBlockHeader: BlockHeader, offset: number) => {
    const randomHash = sha256(userEntropy + entropyBlockHeader.VRF);
    return parseFloat('0.' + Uint8ToInteger(randomHash, offset * 4));
};

export const getRandomInteger = (userEntropy: string, entropyBlockHeader: BlockHeader, offset: number) => {
    const randomHash = sha256(userEntropy + entropyBlockHeader.VRF);

    return Uint8ToInteger(randomHash, offset * 4);
};

export const randomFromSeed = ({ seed, max = 1, min = 0 }: { seed: number; min?: number; max?: number }) => {
    const random = Math.abs((2 * Math.asin(Math.sin(seed))) / Math.PI);

    return random * (max - min) + min; //The maximum is inclusive and the minimum is exclusive
};

export const spread = (num: number, percentage: number) => {
    return [num - num / percentage, num + num / percentage];
};

export const getRandomItemFromArray = (array) => {
    const randomIndex = Math.floor(Math.random() * array.length);
    return array[randomIndex];
};
