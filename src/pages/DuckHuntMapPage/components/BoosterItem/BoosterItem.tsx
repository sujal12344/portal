import { Trans } from 'react-i18next';
import cn from 'classnames';

import Text from '$/components/common/Text';
import Tooltip from '$/components/common/Tooltip';
import { BoosterType } from '$/types/hunt';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import classes from './BoosterItem.module.css';
import BoosterIcon from '../BoosterIcon';

interface Props {
    type: BoosterType;
    onClick: (type: BoosterType) => void;
    count: number;
    isActive: boolean;
}

const BoosterItem = ({ isActive, type, onClick, count }: Props): JSX.Element => {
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
                                <Trans i18nKey={`duck_hunt.boosters.${type}.title`} />
                            </Text>
                        }
                        theme="golden"
                    >
                        <Trans i18nKey={`duck_hunt.boosters.${type}.tooltip`} />
                    </Tooltip>
                    <Text color="yellow" size="medium" align="left">
                        <Trans i18nKey={`duck_hunt.boosters.${type}.bonus`} />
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
