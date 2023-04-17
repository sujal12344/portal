import { useEffect } from 'react';

// eslint-disable-next-line import/prefer-default-export
export const useTurnOffIntercom = (): void => {
    useEffect(() => {
        document.body.classList.add('no-intercom');

        return () => {
            document.body.classList.remove('no-intercom');
        };
    }, []);
};
