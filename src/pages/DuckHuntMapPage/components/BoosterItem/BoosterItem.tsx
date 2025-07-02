import cn from 'classnames';
import { useTranslation } from 'react-i18next';

import Text from '$/components/common/Text';
import Tooltip from '$/components/common/Tooltip';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { BoosterType } from '$/types/hunt';

import BoosterIcon from '../BoosterIcon';
import classes from './BoosterItem.module.css';

interface Props {
    type: BoosterType;
    onClick: (type: BoosterType) => void;
    count: number;
    isActive: boolean;
}

const BoosterItem = ({ isActive, type, onClick, count }: Props): JSX.Element => {
    const { t } = useTranslation('DuckHunt');
    const onPress = useEffectiveCallback(() => {
        onClick(type);
    });

    return (
        <button onClick={onPress} className={cn(isActive && classes.active, classes.root)} type="button">
            <div className={classes.leftBlock}>
                <BoosterIcon type={type} />
                <div className={classes.content}>
                    <Tooltip
                        fitContent
                        position="bottom"
                        target={
                            <Text color="white" size="small">
                                {t(`boosters.${type}.title`)}
                            </Text>
                        }
                        theme="golden"
                    >
                        {t(`boosters.${type}.tooltip`)}
                    </Tooltip>
                    <Text color="yellow" size="medium" align="left">
                        {t(`boosters.${type}.bonus`)}
                    </Text>
                </div>
            </div>
            <div className={classes.count}>
                <Text color="yellow" size="medium" align="left">
                    {count}
                </Text>
            </div>
        </button>
    );
};

export default BoosterItem;
