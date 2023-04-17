import { atom } from 'recoil';

// eslint-disable-next-line import/prefer-default-export
export const notifierOpenAtom = atom({
    key: 'notifier.isOpen',
    default: false,
});
