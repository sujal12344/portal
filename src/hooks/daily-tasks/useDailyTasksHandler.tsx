import { useTranslation } from 'react-i18next';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import couponsService from '$/services/api/coupons';
import showError from '$/utils/showError';
import duckHuntService from '$/services/api/duck-hunt';
import DailyTasksPreview from '$/components/old-pages/Portfolio/components/UserData/daily-task/DailyTasksPreview';

import taskConfig from './config';

const useDailyTasksHandler = (): any => {
    const { t } = useTranslation();
    const infoTasks = useEffectiveCallback(async (userAddress) => {
        try {
            const data = await couponsService.getDailyTasksCompleted(userAddress);

            const { paidLevel } = await duckHuntService.fetchHuntUserLevel(userAddress);
            data.push({ name: 'HUNT', value: paidLevel });
            const MySwal = withReactContent(Swal);
            MySwal.fire({
                title: 'Tasks',
                html: <DailyTasksPreview tasks={data} taskConfig={taskConfig} />,
                showCloseButton: true,
            });
        } catch (err) {
            showError(err, t);
        }
    });

    return { infoTasks };
};
export default useDailyTasksHandler;
