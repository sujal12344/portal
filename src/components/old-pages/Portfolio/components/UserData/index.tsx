import { FC } from 'react';
import { Button } from 'reactstrap';

import MobileScrollerContainer from '$/components/common/MobileScrollerContainer';
import taskIcon from '$/assets/svg/task-icon.svg';
import useDailyTasksHandler from '$/hooks/daily-tasks/useDailyTasksHandler';

import st from './UserData.module.scss';

interface Props {
    className?: string;
    farmName?: string;
    link?: string;
    nickname?: string;
    address: string | null;
}

const UserData: FC<Props> = ({ className, farmName, link, nickname, address }) => {
    const canShowMoreData = farmName && link && nickname;
    const { infoTasks } = useDailyTasksHandler();

    return (
        <MobileScrollerContainer className={className}>
            <div className={st.container}>
                <p className={st.title}>{canShowMoreData ? farmName : address}</p>
                <Button outline className={st.btn_task} onClick={() => infoTasks(address)} color="primary">
                    <img className={st.btn_img} src={taskIcon} alt="task-icon" />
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
