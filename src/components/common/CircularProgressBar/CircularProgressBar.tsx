import React from 'react';

import st from './CircularProgressBar.module.scss';

interface CircularProgressBarProps {
    sqSize: number;
    strokeWidth: number;
    completedTasks: number;
    totalTask: number;
}

const CircularProgressBar: React.FC<CircularProgressBarProps> = ({
    sqSize,
    strokeWidth,
    completedTasks,
    totalTask,
}) => {
    const radius = (sqSize - strokeWidth) / 2;
    const viewBox = `0 0 ${sqSize} ${sqSize}`;
    const dashArray = radius * Math.PI * 2;
    const percentage = (completedTasks / totalTask) * 100;
    const dashOffset = dashArray - (dashArray * percentage) / 100;

    const circleProgressClass = percentage === 100 ? st['circle_progress_green'] : st['circle_progress'];

    return (
        <svg width={sqSize} height={sqSize} viewBox={viewBox}>
            <circle
                className={st.circle_background}
                cx={sqSize / 2}
                cy={sqSize / 2}
                r={radius}
                strokeWidth={`${strokeWidth}px`}
            />
            <circle
                className={circleProgressClass}
                cx={sqSize / 2}
                cy={sqSize / 2}
                r={radius}
                strokeWidth={`${strokeWidth}px`}
                transform={`rotate(-90 ${sqSize / 2} ${sqSize / 2})`}
                style={{
                    strokeDasharray: dashArray,
                    strokeDashoffset: dashOffset,
                }}
            />
            <text className={st.circle_text} x="50%" y="50%" dy=".3em" textAnchor="middle">
                {`${completedTasks}/${totalTask}`}
            </text>
        </svg>
    );
};

export default CircularProgressBar;
