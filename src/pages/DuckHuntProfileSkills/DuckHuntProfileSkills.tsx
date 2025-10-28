import React from 'react';
import { useNavigate } from 'react-router-dom';

import Overlay from '$/components/Overlay';
import Button from '$/components/common/Button';
import Icon from '$/components/common/Icon';
import Title from '$/components/common/Title';
import { ROUTES } from '$/constants';
import useLevelInfo from '$/hooks/hunt/useLevelInfo';
import useSkillResetPrice from '$/hooks/hunt/useSkillResetPrice';
import useUserSkills from '$/hooks/hunt/useUserSkills';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { getPrice } from '$/utils/ducks';

import st from './DuckHuntProfileSkills.module.scss';
import ResetIcon from './components/ResetIcon';
import SkillTree from './smarties/SkillTree/SkillTree';

const arrowLeftIcon = '/img/assets/sprite/full-arrow-left.svg';

const DuckHuntProfileSkills: React.FC = () => {
    const levelInfo = useLevelInfo();
    const navigate = useNavigate();
    const { data: skills } = useUserSkills();
    const { data: price = 0 } = useSkillResetPrice({
        currentLevel: levelInfo.currentLevel,
        resetTimes: levelInfo.resetTimes,
    });

    const handleClose = useEffectiveCallback(() => {
        const hasHistory = window.history.length > 1;

        if (hasHistory) {
            navigate(-1);
        } else {
            navigate(ROUTES.HUNT_PROFILE, { replace: true });
        }
    });

    const handleResetSkills = useEffectiveCallback(() => {
        levelInfo.resetSkills(price);
    });

    return (
        <Overlay isShown onClose={() => ({})} className={st.overlay}>
            <div className={st.skillTreeOverlay}>
                <div className={st.header}>
                    <button className={st.back} type="button" onClick={handleClose}>
                        <Icon item={arrowLeftIcon} />
                    </button>
                    <Title>Skill Tree</Title>
                    <div className={st.points}>
                        <div className={st.pointsCount}>{levelInfo?.upgradePoints}</div>
                        <div className={st.upgradePoints}>upgrade points</div>
                    </div>
                </div>

                <SkillTree />

                {Boolean(skills?.skills.length) && (
                    <Button
                        className={st.resetButton}
                        fluid
                        size="medium"
                        color="yellowReverse"
                        disabled={levelInfo.isResetSkillsLoading}
                        onClick={handleResetSkills}
                    >
                        <ResetIcon />
                        Reset skills {price ? `(${getPrice(price, true, 2)})` : ''}
                    </Button>
                )}
            </div>
        </Overlay>
    );
};

export default DuckHuntProfileSkills;
