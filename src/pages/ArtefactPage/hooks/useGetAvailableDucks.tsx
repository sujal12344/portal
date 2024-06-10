import { useEffect, useState } from 'react';

import { IDuckDetailsV2 } from '$shared/types/ducks';

import useAuth from '$/hooks/useAuth';
import ducksService from '$/services/api/ducks';

const useGetAvailableDucks = (): IDuckDetailsV2[] => {
    const { userAddress } = useAuth();
    const [availableDucks, setAvailableDucks] = useState([] as IDuckDetailsV2[]);

    const fetchDucks = async () => {
        try {
            const allDucks = await ducksService.fetchFreeDucks(userAddress);
            setAvailableDucks(allDucks);
        } catch (err) {
            // eslint-disable-next-line no-console
            console.log(err);
        }
    };
    useEffect(() => {
        fetchDucks();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return availableDucks;
};

export default useGetAvailableDucks;
