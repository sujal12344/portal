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

            // console.log({ dailyTasks, weeklyTasks });

            // Generic milestone expansion logic
            const expandMilestones = (tasks: TaskItem[], configs: ITaskConfig[]): TaskItem[] => {
                const expandedTasks: TaskItem[] = [];

                // console.log({ tasks, configs });

                tasks.forEach((task) => {
                    // console.log({ task });
                    /** for example, { task: { name: 'ROPE', value: 1 } }
                     * task.name = "ROPE", we want to find all configs like "ROPE_5", "ROPE_10", etc.
                     * */
                    const milestonePattern = new RegExp(`^${task.name}_\\d+$`); // e.g., /^ROPE_\d+$/ takes "ROPE_${digit}"
                    const milestoneConfigs = configs.filter((config) => milestonePattern.test(config.name)); // match from all config file and return array of matched configs
                    // for ROPE, it will return [{name: "ROPE_5", total: 5, ...}, {name: "ROPE_10", total: 10, ...}, {name: "ROPE_20", total: 20, ...}, {name: "ROPE_50", total: 50, ...}]
                    // console.log({ milestoneConfigs, task, milestonePattern });

                    // Now, for each matched config, expand into separate task items with their respective milestones
                    if (milestoneConfigs.length > 0) {
                        milestoneConfigs.forEach((config) => {
                            const milestone = config.total; // take value from config file
                            // console.log({ config, milestone, task });
                            expandedTasks.push({
                                name: config.name, // e.g., "ROPE_5"
                                value: task.value >= milestone ? milestone : task.value, // for ROPE, it will 5, 10, 20, or 50 based on user's current progress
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
            // console.log({ dailyTasks, weeklyTasks });
            // console.log({ expandMilestones, expandedDailyTasks });

            return {
                dailyTasks: expandedDailyTasks,
                weeklyTasks: expandedWeeklyTasks,
            };
        },
        enabled: !!userAddress,
    });

    const isTaskNewlyCompleted = useCallback(
        (oldTask: TaskItem | undefined, newTask: TaskItem, configMap: Map<string, ITaskConfig>): boolean => {
            const taskConfig = configMap.get(newTask.name);
            // console.log({ oldTask, newTask, taskConfig });
            if (!taskConfig) {
                console.log('No task config found for', newTask.name);
                return false;
            }

            // CASE 1: Old task exists and newly completed
            if (oldTask) return oldTask.value < taskConfig.total && newTask.value >= taskConfig.total;

            // CASE 2: Old task does not exist, meaning this is the first time we see it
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

        return new Promise<void>(async (resolve) => {
            // Wait for any other modal to close
            await waitForNoModal();

            // Now show the task completion modal
            const isDaily = newlyCompletedDaily.length > 0 && newlyCompletedWeekly.length === 0;

            const completedTask = isDaily ? newlyCompletedDaily[0] : newlyCompletedWeekly[0];
            const taskName = completedTask.name.split('_')[0];
            const taskValue = completedTask.value;

            // [https://github.com/waves-ducks-core/wavesducks-public/blob/main/jsonData/coupons-oracle-tasks.json at line 250]
            // [https://staging.wavesducks.com/api/blockchain/addresses/data/3MwFCBSWkWf9JMqmRyN5WEdoF2MCEPUB1Jx?matches=TASK_.*_.*] and tasks reward key is TASK_{taskName}_{taskValue}_REWARD_{DAILY|WEEKLY}
            const rewardKey = isDaily
                ? `TASK_${taskName}_${taskValue}_REWARD_DAILY`
                : `TASK_${taskName}_${taskValue}_REWARD_WEEKLY`;

            const getRewardValue = async () => {
                const rewardTasks = await couponsService.getRewardTasks();
                const matchedTask = rewardTasks.find((task) => task.key === rewardKey);
                return matchedTask ? matchedTask.value : 0;
            };

            setTimeout(async () => {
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
            }, 500);
        });
    }, [userAddress, queryClient, queryState, t, taskConfigMaps, isTaskNewlyCompleted]);

    return {
        ...queryState,
        checkTaskCompletion,
    };
};

export default useTaskCompletionCheck;
