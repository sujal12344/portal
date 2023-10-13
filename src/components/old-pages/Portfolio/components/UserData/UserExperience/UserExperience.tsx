import { useEffect, useState } from 'react';

import couponsService from '$/services/api/coupons';
import Text from '$/components/common/Text';

interface IUserExperienceProps {
    userAddress: string;
}
const UserExperience: React.FC<IUserExperienceProps> = ({ userAddress }) => {
    const [userExperience, setUserExperience] = useState(0);
    useEffect(() => {
        const getData = async () => {
            const data = await couponsService.helperService.getUserExperience(userAddress);
            setUserExperience(data);
        };

        getData();
    }, [userAddress]);
    return <Text>Exp: {userExperience}</Text>;
};

export default UserExperience;
