import { useTranslation } from 'react-i18next';

import Button from '$/components/common/Button';
import HuntText from '$/components/duck-hunt/HuntText';
import { SkillType } from '$/pages/DuckHuntProfile/types';
import { ROUTES } from '$/constants';
import useLevelInfo from '$/hooks/hunt/useLevelInfo';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';
import useHuntTheme from '$/hooks/themes/useHuntTheme';
import { formatPercent } from '$/utils/formatNumber';

import SkillRow from '../../components/SkillRow';
import ProgressBar from '../../components/ProgressBar/ProgressBar';
import classes from './SkillsBlock.module.css';

const NO_VALUE = '-';

const miniGoldenEggImg = '/static/img/hunt/mini-golden-egg.png';
const pumpkinImg = '/static/img/hunt/pumpkin/golden.png';

const SkillsBlock = (): JSX.Element => {
    const { t } = useTranslation();
    const levelInfo = useLevelInfo();
    const lvl = levelInfo?.currentLevel != null ? levelInfo.currentLevel + 1 : NO_VALUE;
    const { value: theme } = useHuntTheme();
    const isSkillTreeEnabled = useFeatureFlag('SKILL_TREE_ENABLED');

    const filledExperience = levelInfo.levelExp ?? 0;
    const totalExperience = levelInfo.totalLevelExp ?? 0;

    return (
        <div className={classes.root}>
            <div>
                <div className={classes.progressStats}>
                    <HuntText as="span" size="m" color="white">
                        {lvl} lvl
                    </HuntText>
                    <HuntText as="span" size="m" color="white">
                        <span>
                            {levelInfo?.levelExp ?? NO_VALUE}/{levelInfo?.totalLevelExp ?? NO_VALUE}
                        </span>
                        <img
                            src={theme === 'halloween' ? pumpkinImg : miniGoldenEggImg}
                            className={classes.eggIcon}
                            height={24}
                            alt="gEGGs"
                        />
                    </HuntText>
                </div>
                <ProgressBar filled={filledExperience} total={totalExperience} />
                {filledExperience >= totalExperience && (
                    <Button
                        fluid
                        color="yellow"
                        shape="rounded"
                        className={classes.levelUpButton}
                        onClick={levelInfo.increaseLevel}
                        disabled={levelInfo.isLevelUpLoading}
                    >
                        Level Up
                    </Button>
                )}
            </div>
            <div className={classes.skillsWrap}>
                <SkillRow type={SkillType.Magnetism} value={levelInfo?.stats?.[SkillType.Magnetism]} />
                <SkillRow type={SkillType.Hatching} value={levelInfo?.stats?.[SkillType.Hatching]} />
                <SkillRow
                    type={SkillType.Stealing}
                    value={levelInfo?.stats?.[SkillType.Stealing] && formatPercent(levelInfo.stats[SkillType.Stealing])}
                />
            </div>
            <div>
                <Button
                    color="yellow"
                    href={ROUTES.HUNT_PROFILE_SKILL_TREE}
                    fluid
                    shape="rounded"
                    disabled={!isSkillTreeEnabled}
                >
                    {t('duck_hunt.skillTree.btn')}{' '}
                    {levelInfo?.upgradePoints
                        ? t('duck_hunt.skillTree.points', { count: levelInfo.upgradePoints })
                        : ''}
                </Button>
            </div>
            <div>
                <Button color="yellow" href={ROUTES.HUNT_PROFILE_PETS} fluid shape="rounded" disabled={false}>
                    Pets
                </Button>
            </div>
        </div>
    );
};

export default SkillsBlock;
