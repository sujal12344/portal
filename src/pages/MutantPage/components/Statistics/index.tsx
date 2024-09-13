import { FC, ReactNode } from 'react';

import StatisticItem from '../StatisticItem';

export interface IProps {
    className?: string;
    rowClassName?: string;
    items: Array<{ title: string; value: ReactNode }>;
}

const Statistics: FC<IProps> = ({ className, items, rowClassName }) => {
    const content = items.map(({ title, value }) => (
        <StatisticItem key={title} title={title} value={value} className={rowClassName} />
    ));

    if (className) {
        return <div className={className}>{content}</div>;
    }
    return <>{content}</>;
};

export default Statistics;
