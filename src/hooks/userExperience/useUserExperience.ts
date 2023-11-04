import { useEffect, useState } from 'react';

import couponsService from '$/services/api/coupons';

import useAuth from '../useAuth';

const useUserExperience = (): number => {
    const [userExperience, setUserExperience] = useState(0);
    const { userAddress } = useAuth();
    useEffect(() => {
        const getData = async () => {
            const data = await couponsService.helperService.getUserExperience(userAddress);
            setUserExperience(data);
        };

        getData();
    }, [userAddress]);
    return userExperience;
};

export default useUserExperience;
