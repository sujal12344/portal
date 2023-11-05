import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from 'reactstrap';

import taskIcon from '$/assets/svg/task-icon.svg';
import useAuth from '$/hooks/useAuth';
import Text from '$/components/common/Text';

import useTasksHandler from './Task/hooks/useTasksHandler';
import st from './taskbutton.module.scss';

const TaskButton: FC = () => {
    const { infoTasks } = useTasksHandler();
    const { t } = useTranslation();
    const { userAddress } = useAuth();
    return (
        <Button outline className={st.btn_task} onClick={() => infoTasks(userAddress)} color="primary">
            <img className={st.btn_img} src={taskIcon} alt="task-icon" />
            <Text as="p" align="center" size="medium" className={st.daily_tasks_title}>
                {t('tasks.title')}
            </Text>
        </Button>
    );
};

export default TaskButton;
