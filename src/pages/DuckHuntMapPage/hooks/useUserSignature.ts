import { useEffect } from 'react';

import useAuth from '$/hooks/useAuth';

const useUserSignature = (): void => {
    const { requestSignature } = useAuth();

    useEffect(() => {
        requestSignature();
    }, [requestSignature]);
};

export default useUserSignature;
