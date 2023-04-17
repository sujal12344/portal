import { atom } from 'recoil';

// eslint-disable-next-line import/prefer-default-export
export const rentRatioAtom = atom({
    key: 'rent.ratio',
    default: 50,
});

export const rentDurationAtom = atom({
    key: 'rent.duration',
    default: 30,
});
