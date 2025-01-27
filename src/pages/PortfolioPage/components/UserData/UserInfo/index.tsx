import TaskButton from '$/components/TaskButton/TaskButton';
import UserExperience from '$/components/UserExperience/UserExperience';

import st from '../UserData.module.scss';
import ClaimRewardsButton from './ClaimRewardsButton';

const UserInfo = ({ userAddress }: { userAddress: string }): JSX.Element => {
    return (
        <div>
            <button type="button" className={st.userAddress} onClick={() => navigator.clipboard.writeText(userAddress)}>
                {userAddress}
            </button>
            <UserExperience />
            <div className={st.userInfoActionsContainer}>
                <TaskButton />
                <ClaimRewardsButton />
            </div>
        </div>
    );
};
export default UserInfo;
