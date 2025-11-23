import { FC } from 'react';
import { TFunction } from 'react-i18next';
import cn from 'classnames';

import st from './TaskCompletionPreview.module.scss';
import { toFixed2 } from '$/utils/formatNumber';
import { SPICE_DECIMALS } from '$shared/constants';

interface Props {
    reward: number;
    isDaily: boolean;
    t: TFunction;
    className?: string;
}

const TaskCompletionPreview: FC<Props> = ({ reward, isDaily, t, className }) => {
    const formattedReward = toFixed2(reward / SPICE_DECIMALS);

    return (
        <div className={cn(st.container, className, 'extreame-light-bg-for-xmas')}>
            <div className={st.content}>
                <div className={st.iconContainer}>
                    <img src="/static/img/icons/task-complete.svg" alt="Task Complete" className={st.icon} />
                </div>

                <h3 className={st.title}>
                    {isDaily ? t('tasks.daily_tasks_completed') : t('tasks.weekly_tasks_completed')}
                </h3>

                <div className={`${st.rewardContainer} task-completion-reward-container`}>
                    <span className={st.rewardLabel}>{t('tasks.reward')}</span>
                    <div className={st.rewardValue}>
                        <span className={st.amount}>{formattedReward}</span>
                        <img src="/static/img/token/spice.svg" alt="Spice" className={st.spiceIcon} />
                    </div>
                </div>

                <p className={st.message}>{t('tasks.reward_message', { reward: formattedReward })}</p>
            </div>
        </div>
    );
};

export default TaskCompletionPreview;
