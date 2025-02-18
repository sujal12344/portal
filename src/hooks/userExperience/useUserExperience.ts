import { useEffect, useState } from 'react';

import couponsService from '$/services/api/coupons';

import useAuth from '../useAuth';

const useUserExperience = (): { experience: number; rank: number | null } => {
    const [userExperience, setUserExperience] = useState(0);
    const [rank, setRank] = useState<number | null>(null);
    const { userAddress } = useAuth();

    useEffect(() => {
        const getData = async () => {
            const data = await couponsService.helperService.getUserExperience(userAddress);
            setUserExperience(data.experience);
            setRank(data.rank);
        };

        getData();
    }, [userAddress]);

    return { experience: userExperience, rank };
};

export default useUserExperience;
