import { useTranslation } from 'react-i18next';

import Tag from '$/components/common/Tag';

import classes from './BalancePage.module.scss';

interface Props {
    balance: number;
    staked: number;
}

const CollectiveFarmTag = ({ balance, staked }: Props): JSX.Element | null => {
    const { t } = useTranslation('BalancePage');

    if (balance === 0) {
        return null;
    }

    if (staked === 0) {
        return (
            <Tag className={classes.tag} theme="red">
                {t('tags.unstaked')}
            </Tag>
        );
    }

    if (staked === balance) {
        return (
            <Tag className={classes.tag} theme="green">
                {t('tags.all_staked')}
            </Tag>
        );
    }

    if (staked < balance) {
        return (
            <Tag className={classes.tag} theme="yellow">
                {t('tags.partially_staked')}
            </Tag>
        );
    }

    return null;
};

export default CollectiveFarmTag;
