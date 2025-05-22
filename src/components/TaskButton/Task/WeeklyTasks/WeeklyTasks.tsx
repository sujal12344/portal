import { useEffect, useState } from 'react';

import { ContractIntegerData } from '$shared/types';

import couponsService from '$/services/api/coupons';

import TasksPreview from '../../TasksPreview/TasksPreview';
import { TextSize } from '../textSize';

interface DailyTasksProps {
    userAddress: string;
    tasksRewards: ContractIntegerData[];
}

interface IWeeklyTask {
    name: string;
    value: number;
}

const WeeklyTasks = ({ userAddress, tasksRewards }: DailyTasksProps): React.ReactElement => {
    const lang = localStorage.getItem('i18nextLng');
    const [weeklyTasksMissions, setWeeklyTasksMissions] = useState<IWeeklyTask[]>([]);

    type ContractData = {
        key: string;
        type: 'integer' | 'boolean' | 'string';
        value: number | boolean | string;
    };

    const transformTaskData = (scData: ContractData[]) => {
        const grouped: Record<string, Record<string, number | boolean | string>> = {};
        const weeklyTasks: { name: string; text: string; reward: number; total: number; textSize?: TextSize }[] = [];

        const currentLang = localStorage.getItem('i1nextlang') || 'en';

        scData.forEach((item) => {
            const keyWithoutPrefix = item.key.replace(/^TASK_/, '');
            const keyParts = keyWithoutPrefix.split('_');

            if (keyWithoutPrefix === 'LEVELUP_EVERY') {
                if (!grouped['LEVELUP_EVERY']) grouped['LEVELUP_EVERY'] = {};
                grouped['LEVELUP_EVERY']['enabled'] = item.value;
                return;
            }

            let baseKey: string;
            let propKey: string;
            let total: number | null = null;

            baseKey = keyParts.slice(0, 2).join('_');
            propKey = keyParts.slice(2).join('_').toLowerCase();

            const totalMatch = keyParts.find((part) => !isNaN(Number(part)));
            total = totalMatch ? Number(totalMatch) : null;

            if (!grouped[baseKey]) grouped[baseKey] = {};

            if (total !== null) {
                grouped[baseKey]['total'] = total;
            }

            grouped[baseKey][propKey || 'enabled'] = item.value;
            grouped[baseKey]['name'] = baseKey;
        });

        Object.keys(grouped).forEach((baseKey) => {
            const task = grouped[baseKey];

            if (task['enabled'] !== true) return;

            if (currentLang !== 'en') {
                delete task[`text_weekly_en`];
            }
            if (currentLang !== 'ru') {
                delete task[`text_weekly_ru`];
            }
            if (currentLang !== 'es') {
                delete task[`text_weekly_es`];
            }

            task['text'] = task[`text_${currentLang}`] || task['text'];

            const isWeekly = task['reward_weekly'] !== undefined;

            if (isWeekly) {
                let size: string = 'medium';

                if (task[`text_weekly_${currentLang}`]) {
                    task[`text_weekly_${currentLang}`] = String(task[`text_weekly_${currentLang}`]).replace(
                        '{{reward}}',
                        String(Number(task['reward_weekly'] || 0) / 1e8),
                    );

                    size = String(task[`text_daily_${currentLang}`]).length > 80 ? 'small' : 'medium';
                }
                weeklyTasks.push({
                    name: baseKey,
                    text: String(task[`text_weekly_${currentLang}`]),
                    reward: Number(task['reward_weekly']),
                    total: 7,
                    textSize: size as TextSize,
                });
            }
        });

        return {
            weeklyTasks,
        };
    };

    const { weeklyTasks } = transformTaskData(tasksRewards);

    useEffect(() => {
        const getData = async () => {
            const data = await couponsService.getWeeklyTasks(userAddress);
            setWeeklyTasksMissions(data);
        };

        getData();

        return () => {};
    }, [userAddress]);
    return <TasksPreview actions={weeklyTasksMissions} taskConfig={weeklyTasks} isDaily={false} />;
};
export default WeeklyTasks;
