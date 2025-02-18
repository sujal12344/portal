import Text from '$/components/common/Text';
import useUserExperience from '$/hooks/userExperience/useUserExperience';

const UserExperience: React.FC = () => {
    const { experience, rank } = useUserExperience();

    return (
        <Text as="p" size="medium" color="white">
            Exp: {experience} | Rank: {rank !== null ? `#${rank}` : 'Unranked'}
        </Text>
    );
};

export default UserExperience;
