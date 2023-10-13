import { FC } from 'react';
import { Button } from 'reactstrap';
import { useTranslation } from 'react-i18next';

import Text from '$/components/common/Text';
import MobileScrollerContainer from '$/components/common/MobileScrollerContainer';
import taskIcon from '$/assets/svg/task-icon.svg';

import st from './UserData.module.scss';
import useTasksHandler from './Task/hooks/useTasksHandler';
import UserExperience from './UserExperience/UserExperience';

interface Props {
    className?: string;
    farmName?: string;
    link?: string;
    nickname?: string;
    address: string | null;
}

const UserData: FC<Props> = ({ className, farmName, link, nickname, address }) => {
    const canShowMoreData = farmName && link && nickname;
    const { infoTasks } = useTasksHandler();
    const { t } = useTranslation();
    const userAddress = address || '';
    return (
        <MobileScrollerContainer className={className}>
            <div className={st.container}>
                <p className={st.title}>{canShowMoreData ? farmName : address}</p>

                <UserExperience userAddress={userAddress} />
                <Button outline className={st.btn_task} onClick={() => infoTasks(userAddress)} color="primary">
                    <img className={st.btn_img} src={taskIcon} alt="task-icon" />
                    <Text as="p" align="center" size="small" className={st.daily_tasks_title}>
                        {t('tasks.title')}
                    </Text>
                </Button>
                {canShowMoreData && (
                    <a className={st.link} href={link} target="_blank" rel="noreferrer">
                        {nickname}
                    </a>
                )}
            </div>
        </MobileScrollerContainer>
    );
};

export default UserData;
