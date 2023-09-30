import { useTranslation } from 'react-i18next';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import couponsService from '$/services/api/coupons';
import showError from '$/utils/showError';
import OpenSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';
import { SwalType } from '$/components/common/SwalWrapper/interface';
import duckHuntService from '$/services/api/duck-hunt';
import DailyTasksPreview from '$/components/old-pages/Portfolio/components/UserData/daily-task/DailyTasksPreview';

const useDailyTasksHandler = (): any => {
    const { t } = useTranslation();
    const infoTasks = useEffectiveCallback(async (userAddress) => {
        try {
            const data = await couponsService.getDailyTasksCompleted(userAddress);

            const { paidLevel } = await duckHuntService.fetchHuntUserLevel(userAddress);

            OpenSwalWrapper(SwalType.Simple, {
                title: 'Daily Tasks',
                content: <DailyTasksPreview tasks={data} huntLevel={paidLevel} />,
                buttons: {
                    cancel: {
                        text: 'Close',
                        value: 'close',
                        visible: true,
                        className: '',
                        closeModal: true,
                    },
                },
            });
        } catch (err) {
            showError(err, t);
        }
    });

    return { infoTasks };
};
export default useDailyTasksHandler;
