import React, { useState, memo } from 'react';

import { SkillNode } from '$/types/hunt';
import SkillCell from '$/pages/DuckHuntProfileSkills/components/SkillCell';
import UpgradeDialog from '$/pages/DuckHuntProfileSkills/smarties/UpgradeDialog';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useSkillMatrix from '$/hooks/hunt/useSkillMatrix';
import useLevelInfo from '$/hooks/hunt/useLevelInfo';
import useActivateSkill from '$/hooks/hunt/useActivateSkill';

import styles from './SkillTree.module.css';

const SkillTree: React.FC = () => {
    const [openedSkill, setCurrentSkill] = useState<SkillNode | null>(null);
    const { mutateAsync: activateSkill } = useActivateSkill();
    const { data: matrix } = useSkillMatrix();
    const levelInfo = useLevelInfo();

    const onCloseDialog = useEffectiveCallback(() => setCurrentSkill(null));
    const onSubmitDialog = useEffectiveCallback(async () => {
        if (openedSkill) {
            await activateSkill(openedSkill.skill.id);
        }
    });

    return (
        <>
            {openedSkill && (
                <UpgradeDialog
                    selectedSkill={openedSkill}
                    isOpen={!!openedSkill}
                    onClose={onCloseDialog}
                    onSubmit={onSubmitDialog}
                    disabled={!levelInfo?.upgradePoints}
                />
            )}
            {matrix.map((row, i) => (
                // eslint-disable-next-line react/no-array-index-key
                <div className={styles.skillLevel} key={i}>
                    {row.map((n, idx) =>
                        n ? (
                            <SkillCell
                                key={n.skill.id}
                                node={n}
                                onClick={setCurrentSkill}
                                selected={openedSkill === n}
                            />
                        ) : (
                            // eslint-disable-next-line react/no-array-index-key
                            <div key={idx} className={styles.emptyCell} />
                        ),
                    )}
                </div>
            ))}
        </>
    );
};

export default memo(SkillTree);
