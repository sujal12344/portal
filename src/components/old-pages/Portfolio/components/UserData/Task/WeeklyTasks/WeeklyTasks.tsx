import { useEffect, useState } from 'react';

import { ContractIntegerData } from '$shared/types';

import couponsService from '$/services/api/coupons';

import TasksPreview from '../../TasksPreview/TasksPreview';
import configWeeklyTasks from './configWeeklyTasks';

interface WeeklyTasksProps {
    userAddress: string;
    tasksRewards: ContractIntegerData[];
}
interface IWeeklyTask {
    name: string;
    value: number;
}
const WeeklyTasks = ({ userAddress, tasksRewards }: WeeklyTasksProps): React.ReactElement => {
    const [weeklyTasksMissions, setWeeklyTasksMissions] = useState<IWeeklyTask[]>([]);
    const filteredData = tasksRewards.filter((item) => item.key.endsWith('_REWARD_WEEKLY'));

    const updatedConfigWeeklyTasks = configWeeklyTasks.map((task) => {
        const key = `TASK_${task.name}_REWARD_WEEKLY`;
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
            const data = await couponsService.getWeeklyTasks(userAddress);
            setWeeklyTasksMissions(data);
        };

        getData();

        return () => {};
    }, [userAddress]);
    return <TasksPreview taskConfig={updatedConfigWeeklyTasks} actions={weeklyTasksMissions} />;
};
export default WeeklyTasks;
