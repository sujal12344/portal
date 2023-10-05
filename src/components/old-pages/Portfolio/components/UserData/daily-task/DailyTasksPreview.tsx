import React from 'react';
import { useTranslation } from 'react-i18next';

import Text from '$/components/common/Text';
import CircularProgressBar from '$/components/common/CircularProgressBar/CircularProgressBar';

import st from './dailyTasksPreview.module.scss';
import { TextSize } from './textSize';

interface ITaskPreview {
    tasks: Array<{ name: string; value: number }>;
    taskConfig: Array<{ name: string; total: number; translationKey: string; textSize: TextSize }>;
}

const DailyTasksPreview: React.FC<ITaskPreview> = ({ tasks, taskConfig }): React.ReactElement => {
    const { t } = useTranslation();
    const taskComponents = taskConfig.map((config) => {
        const task = tasks.find((t) => t.name === config.name);
        const completedTasks = task ? task.value : 0;

        const textStyle = {
            fontSize: config.textSize || 'medium',
        };
        return (
            <div className={st.task_container} key={config.name}>
                <CircularProgressBar
                    strokeWidth={8}
                    sqSize={75}
                    completedTasks={completedTasks <= config.total ? completedTasks : config.total}
                    totalTask={config.total}
                />
                <Text as="p" align="center" size={textStyle.fontSize} className={st.Text}>
                    {t(config.translationKey)}
                </Text>
            </div>
        );
    });

    return <div className={st.tasks_container}>{taskComponents}</div>;
};

export default DailyTasksPreview;
