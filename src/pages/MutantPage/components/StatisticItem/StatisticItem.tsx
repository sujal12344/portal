import React, { type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import Text from '$/components/common/Text';

import classes from './StatisticItem.module.css';

interface Props {
    title: string;
    value?: ReactNode;
    className?: string;
}

const StatisticItem = ({ title, value, className }: Props): JSX.Element => {
    const { t } = useTranslation();

    return (
        <div className={cn(classes.statistics, className)}>
            <Text className={classes.title}>{t(title)}</Text>
            {value && <Text className={classes.value}>{value}</Text>}
        </div>
    );
};

export default StatisticItem;
