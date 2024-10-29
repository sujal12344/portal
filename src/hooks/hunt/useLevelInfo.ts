import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';

import { sleep } from '$shared/utils';

import transactionService from '$/services/api/transaction';
import userService from '$/services/api/user';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import { SkillStats } from '$/types/hunt';
import showError from '$/utils/showError';

import useOracleStaticValue from '../oracle/useOracleStaticValue';
import useConfig from './useConfig';
import useUserInfo from './useUserInfo';
import useUserSkills from './useUserSkills';

type LevelInfo = {
    currentLevel?: number;
    resetTimes?: number;
    levelExp?: number;
    totalLevelExp?: number;
    stats?: SkillStats;
    upgradePoints?: number;
    isLoading: boolean;
    isLevelUpLoading: boolean;
    isResetSkillsLoading: boolean;
    increaseLevel: () => Promise<void>;
    resetSkills: (price: number) => Promise<void>;
};

export default function useLevelInfo(): LevelInfo {
    const { t } = useTranslation();
    const authType = useSelector(authTypeSelector);
    const [isLevelUpLoading, setLevelUpLoading] = useState(false);
    const [isResetSkillsLoading, setResetSkillsLoading] = useState(false);

    const { data: config, isLoading: isConfigLoading } = useConfig();
    const { data: userInfo, isLoading: isInfoLoading, refetch: refetchUserInfo } = useUserInfo();
    const { data: userSkills, isLoading: isSkillsLoading, refetch: refetchUserSkills } = useUserSkills();
    const { data: extraFee } = useOracleStaticValue('extraFee');

    const increaseLevel = useCallback(async () => {
        if (typeof userInfo?.level === 'undefined' || isLevelUpLoading) return;
        setLevelUpLoading(true);

        try {
            const levelUpPrice = await userService.levelUpMath(userInfo.level + 1);

            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.levelUpForHunt,
                authType,
                levelUpPrice,
                extraFee,
            );

            await waitForTransaction();
            await sleep(500);
            await Promise.all([refetchUserInfo(), refetchUserSkills()]);

            showSuccessMessage(t, 'duck_hunt.notifications.level_up_success');
        } catch (err) {
            showError(err, t);
        } finally {
            setLevelUpLoading(false);
        }
    }, [authType, isLevelUpLoading, refetchUserInfo, refetchUserSkills, t, userInfo?.level, extraFee]);

    const resetSkills = useCallback(
        async (resetSkillsPrice: number) => {
            setResetSkillsLoading(true);

            try {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.resetSkillsForHunt,
                    authType,
                    resetSkillsPrice,
                    extraFee,
                );

                await waitForTransaction();
                await sleep(500);
                await refetchUserSkills();

                showSuccessMessage(t, 'duck_hunt.notifications.skills_reset_success');
            } catch (err) {
                showError(err, t);
            } finally {
                setResetSkillsLoading(false);
            }
        },
        [authType, refetchUserSkills, t, extraFee],
    );

    if (isConfigLoading || isInfoLoading || isSkillsLoading) {
        return {
            resetSkills,
            increaseLevel,
            isLoading: true,
            isLevelUpLoading,
            isResetSkillsLoading,
        };
    }

    const currentLevel = userInfo?.level ?? 0;
    const currentLevelInfo = config?.levels[currentLevel];
    const userExperience = userInfo?.experience ?? 0;
    const upgradePoints = userSkills?.upgradePoints;

    return {
        resetSkills,
        increaseLevel,
        currentLevel: currentLevelInfo?.level,
        levelExp: userExperience - (currentLevelInfo?.totalExperience ?? 0),
        totalLevelExp: currentLevelInfo?.levelExperience,
        stats: userSkills?.stats,
        upgradePoints,
        isLoading: false,
        isLevelUpLoading,
        isResetSkillsLoading,
        resetTimes: userSkills?.resetTimes,
    };
}
