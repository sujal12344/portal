import { atom } from 'recoil';

import { QR_HUNT_WIN_TYPE } from '$shared/enums';

export const isVerifiedAtom = atom<boolean>({
    key: 'qr-hunt.participant.is-verified',
    default: false,
});

export const collectAtom = atom<number>({
    key: 'qr-hunt.participant.collect',
    default: 0,
});

export const prizeAtom = atom<QR_HUNT_WIN_TYPE | null>({
    key: 'qr-hunt.participant.prize',
    default: null,
});
