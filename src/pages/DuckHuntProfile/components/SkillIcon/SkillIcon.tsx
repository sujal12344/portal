import React from 'react';
import cx from 'classnames';

import { SkillType } from '$/pages/DuckHuntProfile/types';

import styles from './SkillIcon.module.scss';

interface Props {
    type: SkillType;
    className?: string;
    onClick?: () => void;
}

const SkillIcon = ({ type, className, onClick }: Props): JSX.Element => (
    <button className={cx(className, styles.picBlock)} onClick={onClick} type="button">
        <img src={`/static/img/hunt/skill/${type}.svg`} alt={type} />
    </button>
);

export default SkillIcon;
