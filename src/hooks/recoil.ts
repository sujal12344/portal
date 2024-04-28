/* eslint-disable @typescript-eslint/no-explicit-any */
import { ChangeEventHandler, useCallback, useMemo } from 'react';
import { RecoilState, useRecoilState } from 'recoil';

import type { Primitive } from '$shared/types';

import { useInputChangeCallback } from './form-elements';

const replaceItemAtIndex = (arr, index, newValue) => [...arr.slice(0, index), newValue, ...arr.slice(index + 1)];

const removeItemAtIndex = (arr, index) => [...arr.slice(0, index), ...arr.slice(index + 1)];

interface EntityUpdater<E> {
    replace: (newValue: E | ((oldValue: E) => E)) => void;
    remove: () => void;
}

export function useAtomFromList<E extends Primitive | Record<string, any>, K extends E[keyof E]>(
    atom: RecoilState<E[]>,
    by: (entity: E) => K,
    keyValue: K,
): [E, EntityUpdater<E>];
export function useAtomFromList<E extends Primitive | Record<string, any>, K extends keyof E>(
    atom: RecoilState<E[]>,
    by: K,
    keyValue: E[K],
): [E, EntityUpdater<E>];
export function useAtomFromList<E extends Primitive | Record<string, any>>(
    atom: RecoilState<E[]>,
    by: keyof E | ((entity: E) => E[keyof E]),
    keyValue: E[keyof E],
): [E, EntityUpdater<E>] {
    const [entityList, setEntityList] = useRecoilState(atom);

    const index = useMemo(
        () => entityList.findIndex((entity) => (typeof by === 'function' ? by(entity) : entity[by] === keyValue)),
        [entityList, keyValue, by],
    );

    const editEntity = useCallback(
        (newValue: E | ((oldValue: E) => E)) => {
            setEntityList(
                replaceItemAtIndex(
                    entityList,
                    index,

                    typeof newValue === 'function' ? newValue(entityList[index]) : newValue,
                ),
            );
        },
        [setEntityList, entityList, index],
    );

    const deleteEntity = useCallback(() => {
        setEntityList(removeItemAtIndex(entityList, index));
    }, [setEntityList, entityList, index]);

    return [
        entityList[index],
        {
            replace: editEntity,
            remove: deleteEntity,
        },
    ];
}

export function useInputRecoilState(atom: RecoilState<string>): [string, ChangeEventHandler<HTMLInputElement>];
export function useInputRecoilState<S>(
    atom: RecoilState<S>,
    mapValue: (value: string, setState: (value: S) => void) => void,
): [string, ChangeEventHandler<HTMLInputElement>];
export function useInputRecoilState(
    atom: RecoilState<any>,
    mapValue: (value: string, setState: (value: any) => void) => void = (value, setState) => setState(value),
): [string, ChangeEventHandler<HTMLInputElement>] {
    const [state, setState] = useRecoilState(atom);

    const changeHandler = useInputChangeCallback((value: string) => {
        mapValue(value, setState);
    });

    return [state, changeHandler];
}
