import { useEffect, useState } from 'react';
import couponsService from '$/services/api/coupons';

const useUserExperience = (userAddress: string | null): { experience: number; rank: number | null } => {
    const [userExperience, setUserExperience] = useState(0);
    const [rank, setRank] = useState<number | null>(null);

    useEffect(() => {
        const getData = async () => {
            if (!userAddress) return; // Ensure address is provided

            try {
                const data = await couponsService.helperService.getUserExperience(userAddress);
                setUserExperience(data.experience);
                setRank(data.rank);
            } catch (error) {
                console.error('[ERROR][useUserExperience]:', error);
            }
        };

        getData();
    }, [userAddress]);

    return { experience: userExperience, rank };
};

export default useUserExperience;
