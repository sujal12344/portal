import TaskButton from '$/components/TaskButton/TaskButton';
import UserExperience from '$/components/UserExperience/UserExperience';
import { ROUTES } from '$/constants';
import { useRouteParams } from '$/hooks/react-router';

import st from '../UserData.module.scss';
import ClaimRewardsButton from '../UserNftData/ClaimRewardsButton';

const UserInfo = ({ userAddress }: { userAddress: string }): JSX.Element => {
    const { tab } = useRouteParams(ROUTES.NEW_FARM);

    return (
        <div>
            <button type="button" className={st.userAddress} onClick={() => navigator.clipboard.writeText(userAddress)}>
                {userAddress}
            </button>
            <UserExperience />
            <div className={st.userInfoActionsContainer}>
                <TaskButton />
                {tab && tab.includes('farming') && <ClaimRewardsButton />}
            </div>
        </div>
    );
};
export default UserInfo;
