import { useEffect } from 'react';
import { atomFamily, useRecoilState } from 'recoil';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';

type Getter<T> = (value: string | null) => T;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const localStorageAtom = atomFamily<any, string>({
    key: 'local-storage',
    default: (key: string) => localStorage.getItem(key),
});

const defaultGetter = (value) => value;

function useLocalStorage(key: string): [string | null, (value: string | null) => void];
function useLocalStorage<T>(key: string, getter: Getter<T>): [T | null, (value: T | string | null) => void];
function useLocalStorage<T>(
    key: string,
    getter: Getter<T> = defaultGetter,
): [T | null, (value: T | string | null) => void] {
    const safeGetter = useEffectiveCallback(getter);
    const [state, setState] = useRecoilState(localStorageAtom(key));

    useEffect(() => {
        const value = localStorage.getItem(key);
        setState(value == null ? null : safeGetter(value));
    }, [key, setState, safeGetter]);

    useEffect(() => {
        if (state == null) {
            localStorage.removeItem(key);
        } else {
            localStorage.setItem(key, typeof state === 'string' ? state : JSON.stringify(state));
        }
    }, [key, state]);

    return [state, setState];
}

export default useLocalStorage;
