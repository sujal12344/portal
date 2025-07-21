import { useEffect, useState } from 'react';

import { ContractIntegerData } from '$shared/types';

import couponsService from '$/services/api/coupons';
import duckHuntService from '$/services/api/duck-hunt';

import TasksPreview from '../../TasksPreview/TasksPreview';
import { TextSize } from '../textSize';

interface DailyTasksProps {
    userAddress: string;
    tasksRewards: ContractIntegerData[];
}

interface IDailyTask {
    name: string;
    value: number;
}

const DailyTasks = ({ userAddress, tasksRewards }: DailyTasksProps): React.ReactElement => {
    const lang = localStorage.getItem('i18nextLng');
    const [dailyTasksMissions, setDailyTasksMissions] = useState<IDailyTask[]>([]);

    type ContractData = {
        key: string;
        type: 'integer' | 'boolean' | 'string';
        value: number | boolean | string;
    };

    const transformTaskData = (scData: ContractData[]) => {
        const grouped: Record<string, Record<string, number | boolean | string>> = {};
        const dailyTasks: { name: string; text: string; reward: number; total: number; textSize?: TextSize }[] = [];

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

            if (lang !== 'en') {
                delete task[`text_daily_en`];
            }
            if (lang !== 'ru') {
                delete task[`text_daily_ru`];
            }
            if (lang !== 'es') {
                delete task[`text_daily_es`];
            }

            task['text'] = task[`text_${lang}`] || task['text'];
            const isDaily = task['reward_daily'] !== undefined;

            if (isDaily) {
                let size: string = 'medium';

                if (task[`text_daily_${lang}`]) {
                    task[`text_daily_${lang}`] = String(task[`text_daily_${lang}`]).replace(
                        '{{reward}}',
                        String(Number(task['reward_daily'] || 0) / 1e8),
                    );

                    size = String(task[`text_daily_${lang}`]).length > 80 ? 'small' : 'medium';
                }

                dailyTasks.push({
                    name: baseKey,
                    text: String(task[`text_daily_${lang}`]),
                    reward: Number(task['reward_daily']),
                    total: Number(task['total'] || 1),
                    textSize: size as TextSize,
                });
            }
        });

        return {
            dailyTasks,
        };
    };

    const { dailyTasks } = transformTaskData(tasksRewards);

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
    return <TasksPreview actions={dailyTasksMissions} taskConfig={dailyTasks} isDaily />;
};
export default DailyTasks;
