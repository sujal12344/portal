import { useEffect, useState } from 'react';

import { ContractIntegerData } from '$shared/types';

import couponsService from '$/services/api/coupons';
import duckHuntService from '$/services/api/duck-hunt';

import TasksPreview from '../../TasksPreview/TasksPreview';
import configDailyTasks from './configDailyTasks';

interface DailyTasksProps {
    userAddress: string;
    tasksRewards: ContractIntegerData[];
}
interface IDailyTask {
    name: string;
    value: number;
}
const DailyTasks = ({ userAddress, tasksRewards }: DailyTasksProps): React.ReactElement => {
    const [dailyTasksMissions, setDailyTasksMissions] = useState<IDailyTask[]>([]);
    const filteredData = tasksRewards.filter((item) => item.key.endsWith('_REWARD_DAILY'));
    const updatedConfigDailyTasks = configDailyTasks.map((task) => {
        const key = `TASK_${task.name}_REWARD_DAILY`;
        const matchingTask = filteredData.find((item) => item.key === key);
        if (matchingTask) {
            const updatedTask = { ...task };
            updatedTask.reward = matchingTask.value;
            return updatedTask;
        }
        return task;
    });
    useEffect(() => {
        const getData = async () => {
            const data = await couponsService.getDailyTasks(userAddress);
            const { paidLevel } = await duckHuntService.fetchHuntUserLevel(userAddress);
            const updatedData = [...data, { name: 'LEVELUP', value: paidLevel }];
            setDailyTasksMissions(updatedData);
        };

        getData();

        return () => {};
    }, [userAddress]);
    return <TasksPreview taskConfig={updatedConfigDailyTasks} actions={dailyTasksMissions} isDaily />;
};
export default DailyTasks;
