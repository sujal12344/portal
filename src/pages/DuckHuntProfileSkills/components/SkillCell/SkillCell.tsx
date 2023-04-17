import React from 'react';
import cn from 'classnames';

import SkillIcon from '$/pages/DuckHuntProfile/components/SkillIcon';
import { SkillNode } from '$/types/hunt';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import styles from './SkillCell.module.scss';

interface SkillCellProps {
    node: SkillNode;
    onClick: (node: SkillNode) => void;
    selected?: boolean;
}

const SkillCell: React.FC<SkillCellProps> = ({ node, onClick, selected }) => {
    const { skill, directions } = node;

    const onSkillClick = useEffectiveCallback(() => onClick(node));

    return (
        <div className={styles.skillContainer}>
            <div className={styles.skillContainerRow}>
                <SkillIcon
                    className={cn(styles.skill, {
                        [styles.skillClicked]: selected,
                        [styles.skillActive]: node.state === 'enabled',
                        [styles.skillSelected]: node.state === 'picked',
                    })}
                    type={skill.type}
                    onClick={onSkillClick}
                />
                <div className={cn(styles.rightLine, { [styles.filled]: directions.includes('right') })} />
            </div>
            <div className={cn(styles.bottomLine, { [styles.filled]: directions.includes('down') })} />
        </div>
    );
};

export default SkillCell;
