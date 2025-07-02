import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';
import Tooltip from '$/components/common/Tooltip';
import SkillIcon from '$/pages/DuckHuntProfile/components/SkillIcon';
import { SkillType } from '$/pages/DuckHuntProfile/types';

import classes from './SkillRow.module.css';

interface Props {
    type: SkillType;
    value?: number;
}

const SkillRow = ({ type, value }: Props): JSX.Element => (
    <div className={classes.root}>
        <SkillIcon type={type} />
        <div className={classes.content}>
            <Tooltip
                fitContent
                position="bottom"
                target={
                    <Text color="white" size="small">
                        <Trans i18nKey={`skills.${type}.title`} ns="DuckHunt" />
                    </Text>
                }
                theme="golden"
            >
                <Trans i18nKey={`skills.${type}.tooltip`} ns="DuckHunt" />
            </Tooltip>
            <Text color="yellow" size="medium">
                {value ? <Trans i18nKey={`skills.${type}.bonus`} ns="DuckHunt" values={{ value }} /> : 0}
            </Text>
        </div>
    </div>
);

export default SkillRow;
