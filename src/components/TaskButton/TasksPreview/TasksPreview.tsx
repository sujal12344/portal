import React from 'react';
import { useTranslation } from 'react-i18next';

import CircularProgressBar from '$/components/common/CircularProgressBar/CircularProgressBar';
import Text from '$/components/common/Text';

import { TextSize } from '../Task/textSize';
import st from './TasksPreview.module.scss';

interface ITaskPreview {
    actions: Array<{ name: string; value: number }>;
    taskConfig: Array<{ name: string; total: number; translationKey: string; textSize: TextSize; reward: number }>;
    isDaily?: boolean;
}

const TasksPreview: React.FC<ITaskPreview> = ({ actions, taskConfig, isDaily }): React.ReactElement => {
    const { t } = useTranslation();
    const taskComponents = taskConfig.map((config) => {
        const task = actions.find((action) => action.name === (isDaily ? config.name.split('_')[0] : config.name));
        const completedTasks = task ? task.value : 0;

        const textStyle = {
            fontSize: config.textSize || 'medium',
        };
        const reward = config.reward / 100000000;
        return (
            <div className={st.task_container} key={config.name}>
                <CircularProgressBar
                    strokeWidth={8}
                    sqSize={75}
                    completedTasks={completedTasks <= config.total ? completedTasks : config.total}
                    totalTask={config.total}
                />
                <Text as="p" align="center" size={textStyle.fontSize} className={st.Text}>
                    {t(config.translationKey, { reward })}
                </Text>
            </div>
        );
    });

    return <div className={st.tasks_container}>{taskComponents}</div>;
};

export default TasksPreview;
