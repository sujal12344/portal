import React from 'react';
import { useTranslation } from 'react-i18next';

import Text from '$/components/common/Text';
import CircularProgressBar from '$/components/common/CircularProgressBar/CircularProgressBar';

import st from './dailyTasksPreview.module.scss';

interface ITaskPreview {
    tasks: Array<{ name: string; value: number }>;
    huntLevel: number;
}
const DailyTasksPreview: React.FC<ITaskPreview> = ({ tasks, huntLevel }: ITaskPreview): React.ReactElement => {
    let rebirth = 0;
    let rope = 0;
    let feed = 0;
    const { t } = useTranslation();
    for (const task of tasks) {
        if (task.name === 'REBIRTH') {
            rebirth = task.value;
        }
        if (task.name === 'FEEDDUCKLING10') {
            feed = task.value;
        }
        if (task.name === 'ROPE') {
            rope = task.value;
        }
    }
    return (
        <div className={st.tasks_container}>
            <div className={st.task_container}>
                <CircularProgressBar strokeWidth={8} sqSize={75} completedTasks={rebirth} totalTask={1} />
                <Text as="p" align="center" size="medium" className={st.Text}>
                    {t('daily_tasks.rebirth')}
                </Text>
            </div>

            <div className={st.task_container}>
                <CircularProgressBar strokeWidth={8} sqSize={75} completedTasks={rope <= 5 ? rope : 5} totalTask={5} />
                <Text as="p" align="center" size="medium" className={st.Text}>
                    {t('daily_tasks.rope_5')}
                </Text>
            </div>
            <div className={st.task_container}>
                <CircularProgressBar
                    strokeWidth={8}
                    sqSize={75}
                    completedTasks={rope <= 10 ? rope : 10}
                    totalTask={10}
                />
                <Text as="p" align="center" size="medium" className={st.Text}>
                    {t('daily_tasks.rope_10')}
                </Text>
            </div>
            <div className={st.task_container}>
                <CircularProgressBar
                    strokeWidth={8}
                    sqSize={75}
                    completedTasks={rope <= 15 ? rope : 15}
                    totalTask={15}
                />
                <Text as="p" align="center" size="medium" className={st.Text}>
                    {t('daily_tasks.rope_15')}
                </Text>
            </div>
            <div className={st.task_container}>
                <CircularProgressBar strokeWidth={8} sqSize={75} completedTasks={huntLevel} totalTask={30} />
                <Text as="p" align="center" size="medium" className={st.Text}>
                    {t('daily_tasks.levelUp')}
                </Text>
            </div>
            <div className={st.task_container}>
                <CircularProgressBar strokeWidth={8} sqSize={75} completedTasks={feed} totalTask={1} />
                <Text as="p" align="center" size="small" className={st.Text}>
                    {t('daily_tasks.feed')}
                </Text>
            </div>
        </div>
    );
};

export default DailyTasksPreview;
