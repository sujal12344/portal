import { useTranslation } from 'react-i18next';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import couponsService from '$/services/api/coupons';
import showError from '$/utils/showError';

import openSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';
import { SwalType } from '$/components/common/SwalWrapper/interface';
import Tasks from '../Tasks';

type useTaskHandlerType = {
    infoTasks: (userAddress: string) => void;
};

const useTasksHandler = (): useTaskHandlerType => {
    const { t } = useTranslation();
    const infoTasks = useEffectiveCallback(async (userAddress: string) => {
        try {
            const rewardsTasks = await couponsService.getRewardTasks();

            openSwalWrapper(SwalType.Simple, {
                title: 'Tasks',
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
