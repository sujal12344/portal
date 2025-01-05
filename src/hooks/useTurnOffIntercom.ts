import { useEffect } from 'react';

export const useTurnOffIntercom = (): void => {
    useEffect(() => {
        document.body.classList.add('no-intercom');

        return () => {
            document.body.classList.remove('no-intercom');
        };
    }, []);
};
