import React from 'react';
import { useTranslation } from 'react-i18next';

import Tag from '$/components/common/Tag';

import classes from './BalancePage.module.scss';

interface Props {
    balance: number;
    staked: number;
}

const CollectiveFarmTag = ({ balance, staked }: Props): JSX.Element | null => {
    const { t } = useTranslation();

    if (balance === 0) {
        return null;
    }

    if (staked === 0) {
        return (
            <Tag className={classes.tag} theme="red">
                {t('balance.tags.unstaked')}
            </Tag>
        );
    }

    if (staked === balance) {
        return (
            <Tag className={classes.tag} theme="green">
                {t('balance.tags.all_staked')}
            </Tag>
        );
    }

    if (staked < balance) {
        return (
            <Tag className={classes.tag} theme="yellow">
                {t('balance.tags.partially_staked')}
            </Tag>
        );
    }

    return null;
};

export default CollectiveFarmTag;
