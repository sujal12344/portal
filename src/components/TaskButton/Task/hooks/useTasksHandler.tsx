import { useTranslation } from 'react-i18next';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import couponsService from '$/services/api/coupons';
import showError from '$/utils/showError';

import Tasks from '../Tasks';

type useTaskHandlerType = {
    infoTasks: (userAddress: string) => void;
};

const useTasksHandler = (): useTaskHandlerType => {
    const { t } = useTranslation();
    const infoTasks = useEffectiveCallback(async (userAddress: string) => {
        try {
            const rewardsTasks = await couponsService.getRewardTasks();
            const TasksSwal = withReactContent(Swal);
            TasksSwal.fire({
                title: t('tasks.title'),
                html: <Tasks userAddress={userAddress} tasksRewards={rewardsTasks} />,
                showCloseButton: true,
                showConfirmButton: false,
                customClass: { closeButton: 'btn-close-modal' },
            });
        } catch (err) {
            showError(err, t);
        }
    });

    return { infoTasks };
};
export default useTasksHandler;
