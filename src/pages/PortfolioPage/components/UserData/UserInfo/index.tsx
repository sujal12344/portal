import TaskButton from '$/components/TaskButton/TaskButton';
import UserExperience from '$/components/UserExperience/UserExperience';
import { Tooltip, UncontrolledTooltip } from 'reactstrap';

import st from '../UserData.module.scss';
import ClaimRewardsButton from './ClaimRewardsButton';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

const UserInfo = ({ userAddress }: { userAddress: string }): JSX.Element => {
    const [tooltipOpen, setTooltipOpen] = useState(false);
    const { t } = useTranslation();
    useEffect(() => {
        if (tooltipOpen) {
            const timer = setTimeout(() => {
                setTooltipOpen(false);
            }, 2000);

            return () => clearTimeout(timer);
        }
    }, [tooltipOpen]);

    return (
        <div>
            <button
                type="button"
                id="address-button"
                className={st.userAddress}
                onClick={() => {
                    setTooltipOpen(true);
                    navigator.clipboard.writeText(userAddress);
                }}
            >
                {userAddress}
            </button>
            <Tooltip target="address-button" isOpen={tooltipOpen}>
                {t('portfolio.tooltips.address_copied')}
            </Tooltip>
            <UserExperience />
            <div className={st.userInfoActionsContainer}>
                <TaskButton />
                <ClaimRewardsButton />
            </div>
        </div>
    );
};
export default UserInfo;
