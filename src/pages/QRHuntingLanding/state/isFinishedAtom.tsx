import { atom } from 'recoil';

const isFinishedAtom = atom<boolean>({
    key: 'qr-hunt.isFinished',
    default: false,
});

export default isFinishedAtom;
