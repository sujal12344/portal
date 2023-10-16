import { useTranslation } from 'react-i18next';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import couponsService from '$/services/api/coupons';
import showError from '$/utils/showError';

import Tasks from '../Tasks';

const useTasksHandler = (): any => {
    const { t } = useTranslation();
    const infoTasks = useEffectiveCallback(async (userAddress: string) => {
        try {
            const rewardsTasks = await couponsService.getRewardTasks();
            const TasksSwal = withReactContent(Swal);
            TasksSwal.fire({
                title: 'Tasks',
                html: <Tasks userAddress={userAddress} tasksRewards={rewardsTasks} />,
                showCloseButton: true,
                showConfirmButton: false,
                customClass: { closeButton: 'btn-close-tasks' },
            });
        } catch (err) {
            showError(err, t);
        }
    });

    return { infoTasks };
};
export default useTasksHandler;
