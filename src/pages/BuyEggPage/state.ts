import { atom } from 'recoil';

import { ProviderProps } from './features/context';

const cryptoTabInitialValueAtom = atom<ProviderProps | undefined>({
    key: 'CryptoTab.initialValue',
    default: undefined,
});

export default cryptoTabInitialValueAtom;
