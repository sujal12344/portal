import { atom } from 'recoil';

export const rentRatioAtom = atom({
    key: 'rent.ratio',
    default: 50,
});

export const rentDurationAtom = atom({
    key: 'rent.duration',
    default: 30,
});
