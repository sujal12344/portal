import { useLayoutEffect } from 'react';

function useLockBodyScroll(lockScroll: boolean): void {
    useLayoutEffect(() => {
        const {
            body: { classList },
        } = document;

        if (lockScroll) {
            classList.add('body-lock');
        }

        return () => {
            classList.remove('body-lock');
        };
    }, [lockScroll]);
}

export default useLockBodyScroll;
