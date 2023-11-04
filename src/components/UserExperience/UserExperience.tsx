import Text from '$/components/common/Text';
import useUserExperience from '$/hooks/userExperience/useUserExperience';

const UserExperience: React.FC = () => {
    const userExperience = useUserExperience();
    return (
        <Text as="p" size="medium" color="white">
            Exp: {userExperience}
        </Text>
    );
};

export default UserExperience;
