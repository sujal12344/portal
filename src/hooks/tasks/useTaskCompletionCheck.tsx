import { useCallback, useMemo } from 'react';
import { useQuery, useQueryClient, UseQueryResult } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import Swal from 'sweetalert2';

import useAuth from '$/hooks/useAuth';
import couponsService from '$/services/api/coupons';
import configDailyTasks from '$/components/TaskButton/Task/DailyTasks/configDailyTasks';
import configWeeklyTasks from '$/components/TaskButton/Task/WeeklyTasks/configWeeklyTasks';
import { showSuccessMessage } from '$/services/utils';
import { SwalType } from '$/components/common/SwalWrapper/interface';
import openSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';
import TaskCompletionPreview from '$/components/TaskButton/TasksPreview/TaskCompletionPreview';

export interface TaskItem {
    name: string;
    value: number;
}

export interface TaskState {
    dailyTasks: TaskItem[];
    weeklyTasks: TaskItem[];
}
export interface ITaskConfig {
    name: string;
    total: number;
    translationKey: string;
    textSize: string | undefined;
    reward: number;
}

export const taskStateQueryKey = (userAddress: addressId): string[] => ['task-state', userAddress];

const waitForNoModal = async () => {
    // Wait until no modal is open
    while (Swal.isVisible()) {
        await new Promise((resolve) => setTimeout(resolve, 100));
    }
};

const useTaskCompletionCheck = (): UseQueryResult<TaskState, Error> & {
    checkTaskCompletion: () => Promise<void>;
} => {
    const { t } = useTranslation();
    const { userAddress } = useAuth();
    const queryClient = useQueryClient();

    const taskConfigMaps = useMemo(() => {
        const dailyMap = new Map<string, ITaskConfig>();
        const weeklyMap = new Map<string, ITaskConfig>();

        configDailyTasks.forEach((task: ITaskConfig) => dailyMap.set(task.name, task));
        configWeeklyTasks.forEach((task: ITaskConfig) => weeklyMap.set(task.name, task));

        return { daily: dailyMap, weekly: weeklyMap };
    }, []);

    const queryState = useQuery({
        queryKey: taskStateQueryKey(userAddress || ''),
        queryFn: async () => {
            const [dailyTasks, weeklyTasks] = await Promise.all([
                couponsService.getDailyTasks(userAddress),
                couponsService.getWeeklyTasks(userAddress),
            ]);

            // Generic milestone expansion logic
            const expandMilestones = (tasks: TaskItem[], configs: ITaskConfig[]): TaskItem[] => {
                const expandedTasks: TaskItem[] = [];

                tasks.forEach((task) => {
                    const milestonePattern = new RegExp(`^${task.name}_\\d+$`);
                    const milestoneConfigs = configs.filter((config) => milestonePattern.test(config.name));

                    if (milestoneConfigs.length > 0) {
                        milestoneConfigs.forEach((config) => {
                            const milestone = config.total;
                            expandedTasks.push({
                                name: config.name,
                                value: task.value >= milestone ? milestone : task.value,
                            });
                        });
                    } else {
                        // If no milestone configs found, keep the original task
                        // this especially for LEVELUP because this isn't come from Backend Smart Contract, it's hardcoded in frontend at DailyTasks.tsx line 116, also for future tasks without milestones

                        const taskConfig = configs.find((c) => c.name === task.name);
                        if (taskConfig) {
                            const taskValue = task.value >= taskConfig.total ? taskConfig.total : task.value;
                            expandedTasks.push({
                                name: task.name,
                                value: taskValue,
                            });
                        } else {
                            console.error(`No config found for task: ${task.name}`);
                            console.warn(`No config found for task: ${task.name}`);
                        }
                    }
                });
                return expandedTasks;
            };
            const expandedDailyTasks = expandMilestones(dailyTasks, configDailyTasks);
            const expandedWeeklyTasks = expandMilestones(weeklyTasks, configWeeklyTasks);

            return {
                dailyTasks: expandedDailyTasks,
                weeklyTasks: expandedWeeklyTasks,
            };
        },
        enabled: !!userAddress,
        staleTime: 5 * 60 * 1000,
        refetchInterval: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        refetchOnMount: false,
    });

    // Cache reward tasks to avoid fetching them on every completion check
    const rewardTasksQuery = useQuery({
        queryKey: ['task-rewards'],
        queryFn: async () => couponsService.getRewardTasks(),
        enabled: !!userAddress,
        staleTime: 60 * 60 * 1000,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        refetchOnMount: false,
    });

    const { data: cachedRewardTasks, refetch: refetchRewardTasks } = rewardTasksQuery;

    const isTaskNewlyCompleted = useCallback(
        (oldTask: TaskItem | undefined, newTask: TaskItem, configMap: Map<string, ITaskConfig>): boolean => {
            const taskConfig = configMap.get(newTask.name);
            if (!taskConfig) {
                console.warn('No task config found for', newTask.name);
                return false;
            }

            if (oldTask) return oldTask.value < taskConfig.total && newTask.value >= taskConfig.total;

            return newTask.value === taskConfig.total;
        },
        [],
    );

    const checkTaskCompletion = useCallback(async () => {
        if (!userAddress) return;

        const prevState = queryClient.getQueryData<TaskState>(taskStateQueryKey(userAddress));

        await queryState.refetch();

        const currentState = queryClient.getQueryData<TaskState>(taskStateQueryKey(userAddress));

        if (!prevState || !currentState) return;

        const newlyCompletedDaily = currentState.dailyTasks.filter((newTask) => {
            const oldTask = prevState.dailyTasks.find((t) => t.name === newTask.name);

            // Early return: if oldTask exists and has no change, skip
            if (oldTask && oldTask.value === newTask.value) return false;
            if (!newTask || !taskConfigMaps.daily) return false;

            return isTaskNewlyCompleted(oldTask, newTask, taskConfigMaps.daily);
        });

        const newlyCompletedWeekly = currentState.weeklyTasks.filter((newTask) => {
            const prevTask = prevState.weeklyTasks.find((t) => t.name === newTask.name);

            // Early return: if prevTask exists and has no change, skip
            if (prevTask && prevTask.value === newTask.value) return false;
            if (!newTask || !taskConfigMaps.weekly) return false;

            return isTaskNewlyCompleted(prevTask, newTask, taskConfigMaps.weekly);
        });

        const hasNewCompletions = newlyCompletedDaily.length > 0 || newlyCompletedWeekly.length > 0;

        if (!hasNewCompletions) return;

        const isDaily = newlyCompletedDaily.length > 0 && newlyCompletedWeekly.length === 0;
        const completedTask = isDaily ? newlyCompletedDaily[0] : newlyCompletedWeekly[0];
        const completedTaskName = completedTask.name;
        const isRebirthTask = completedTaskName.startsWith('REBIRTH');

        return new Promise<void>(async (resolve) => {
            // For most flows, avoid stacking modals; but allow rebirth task popups to appear immediately.
            if (!isRebirthTask) {
                await waitForNoModal();
            }

            let taskName = completedTask.name.split('_')[0];
            let taskValue = completedTask.value;

            if (taskName.startsWith('ROPE')) {
                //  since "ROPE" don't follow the pattern, there fore task name is 'ROPE' for ROPE_5, ROPE_10 etc and task value is 5, 10 etc
                //  newlyCompletedWeekly: Array(14) [
                //   { name: 'BUY5_1', value: 1 },
                //   { name: 'BUY20_1', value: 1 },
                //   { name: 'BUY50_1', value: 1 },
                //   { name: 'FEEDDUCKLING10_1', value: 1 },
                //   { name: 'ROPE_5', value: 1 }, // here it don't follow the pattern and from SC keys it want TASK_ROPE_5_REWARD_WEEKLY
                //   { name: 'ROPE_10', value: 1 }, //here it don't follow the pattern and from SC keys it want TASK_ROPE_10_REWARD_WEEKLY
                //   { name: 'RECHARGE_1', value: 1 },
                //   { name: 'REBIRTH_1', value: 1 },
                //   { name: 'VEGG10000000_1', value: 1 },
                //   { name: 'REBIRTHTURTLE_1', value: 1 },
                //   { name: 'REBIRTHCANINE_1', value: 2 },
                //   { name: 'VEGG500000_1', value: 1 },
                //   { name: 'WEARITEM_1', value: 1 },
                //   { name: 'LEVELUP', value: 1 } // here it don't follow the pattern and from SC keys it want TASK_LEVELUP_30_REWARD_WEEKLY
                // ]
                // below is SC keys
                // https://staging.wavesducks.com/api/blockchain/addresses/data/3MwFCBSWkWf9JMqmRyN5WEdoF2MCEPUB1Jx?matches=TASK_.*_.*
                console.log('ROPE task completed:', completedTask);
                taskName = 'ROPE';
                taskValue = parseInt(completedTask.name.split('_')[1], 10);
            }

            const rewardKey = isDaily
                ? `TASK_${taskName}_${taskValue}_REWARD_DAILY`
                : `TASK_${taskName}_${taskValue}_REWARD_WEEKLY`;

            const getRewardValue = async () => {
                let rewardTasks = cachedRewardTasks;

                if (!rewardTasks) {
                    const result = await refetchRewardTasks();
                    rewardTasks = result.data;
                }

                if (!rewardTasks) return 0;

                const matchedTask = rewardTasks.find((task) => task.key === rewardKey);
                return matchedTask ? matchedTask.value : -0; //-0 indicates no reward and helps to debug missing reward cases
            };

            const taskReward = await getRewardValue();
            showSuccessMessage(t, isDaily ? 'tasks.daily_tasks_completed' : 'tasks.weekly_tasks_completed');

            openSwalWrapper(SwalType.Simple, {
                title: t('common.congrats'),
                html: <TaskCompletionPreview reward={taskReward} isDaily={isDaily} t={t} />,
                customClass: {
                    popup: 'rebirthPreviewSwal',
                },
                confirmButtonText: t('common.ok'),
            }).then(() => {
                queryClient.invalidateQueries({ queryKey: taskStateQueryKey(userAddress) });
                resolve();
            });
        });
    }, [
        userAddress,
        queryClient,
        queryState,
        t,
        taskConfigMaps,
        isTaskNewlyCompleted,
        cachedRewardTasks,
        refetchRewardTasks,
    ]);

    return {
        ...queryState,
        checkTaskCompletion,
    };
};

export default useTaskCompletionCheck;
