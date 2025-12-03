import React from 'react';
import { useTranslation } from 'react-i18next';

import Button from '$/components/common/Button';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import useMantleHandlers from '../../hooks/useMantleHandlers';
import MantleSelector from '../MantleSelector';
import ContentBlock from '$/pages/DuckPage/components/ContentBlock';
import { fireUpgradeMantleModal } from '$/components/Cards/FreeMantle/components/UpdateLevelModal';
import useAuth from '$/hooks/useAuth';

import st from './MantleBoost.module.scss';

interface MantleBoostProps {
    mantleId?: string;
    mantleLevel?: number;
    mantleBoost?: number;
    baseFarmingPower?: number;
    onWearMantle?: () => void;
    onMantleUpgraded?: () => void;
    isOwner: boolean;
    isLoadingMantle?: boolean;
    mantleEggInvested?: number;
}

const MantleBoost: React.FC<MantleBoostProps> = ({
    mantleId,
    mantleLevel,
    mantleBoost,
    baseFarmingPower,
    isOwner,
    isLoadingMantle,
    onMantleUpgraded,
    mantleEggInvested = 0,
}) => {
    const { t } = useTranslation('AnimalPage');
    const { t: tTranslations } = useTranslation('translations');
    const { authType, userAddress } = useAuth();
    const { handleOpenMantleSelector, handleCloseMantleSelector, handleSelectMantle, isMantleSelectorOpen } =
        useMantleHandlers();

    const handleUpgradeMantle = async () => {
        if (!mantleId || !mantleLevel) return;

        await fireUpgradeMantleModal({
            t: tTranslations,
            authType,
            currentLevel: mantleLevel,
            artefactId: mantleId,
            userAddress,
            alreadyInvested: mantleEggInvested,
        });

        // Trigger refresh
        if (onMantleUpgraded) {
            onMantleUpgraded();
        }
    };

    const boostPercentage = mantleBoost ? ((mantleBoost - 1) * 100).toFixed(1) : '0.0';
    const maxBoostPercentage = '339.0'; // Max level gives +339% boost

    // Calculate farming power effect
    const currentFarmingPower = baseFarmingPower || 0;
    const boostedFarmingPower = mantleBoost ? Math.round(currentFarmingPower * mantleBoost) : currentFarmingPower;
    const farmingPowerIncrease = boostedFarmingPower - currentFarmingPower;

    return (
        <ContentBlock>
            <Title as="h3" size="h3">
                {t('vegg_farming_tab.mantle_boost.title')}
            </Title>

            <div className={st.boostInfo}>
                {isLoadingMantle ? (
                    <div className={st.loading}>
                        <Text>
                            {t('vegg_farming_tab.mantle_boost.checking_mantle', {
                                defaultValue: 'Checking mantle status...',
                            })}
                        </Text>
                    </div>
                ) : mantleId ? (
                    <>
                        <div className={st.mantleDetails}>
                            <Text>{t('vegg_farming_tab.mantle_boost.level', { level: mantleLevel || 0 })}</Text>
                        </div>

                        <div className={st.boostDisplay}>
                            <Text>
                                {t('vegg_farming_tab.mantle_boost.boost', { boost: boostPercentage })} (
                                {t('vegg_farming_tab.mantle_boost.multiplier', { multiplier: mantleBoost?.toFixed(2) })}
                                )
                            </Text>
                            {farmingPowerIncrease > 0 && (
                                <Text>
                                    {t('vegg_farming_tab.mantle_boost.farming_power_change', {
                                        current: currentFarmingPower,
                                        boosted: boostedFarmingPower,
                                        increase: farmingPowerIncrease,
                                    })}
                                </Text>
                            )}
                        </div>
                    </>
                ) : (
                    <div className={st.noMantle}>
                        <Text>
                            {t('vegg_farming_tab.mantle_boost.no_mantle_equipped')} <br />
                        </Text>
                        <Text size="small">
                            {t('vegg_farming_tab.mantle_boost.boost_info', { maxBoost: maxBoostPercentage })}
                            <br />
                        </Text>
                        {currentFarmingPower > 0 && (
                            <Text size="small">
                                {t('vegg_farming_tab.mantle_boost.current_farming_power', {
                                    power: currentFarmingPower,
                                })}
                            </Text>
                        )}
                    </div>
                )}
            </div>

            {isOwner && !mantleId && !isLoadingMantle && (
                <Button
                    color="default"
                    fluid={true}
                    size="big"
                    className={st.wearMantleBtn}
                    onClick={handleOpenMantleSelector}
                >
                    {t('vegg_farming_tab.mantle_boost.equip_mantle')}
                </Button>
            )}

            {isOwner && mantleId && !isLoadingMantle && mantleLevel && mantleLevel < 339 && (
                <Button
                    color="yellow"
                    fluid={true}
                    size="big"
                    className={st.upgradeMantleBtn}
                    onClick={handleUpgradeMantle}
                >
                    {t('vegg_farming_tab.mantle_boost.upgrade_mantle', { defaultValue: 'Upgrade Mantle' })}
                </Button>
            )}

            <MantleSelector
                isOpen={isMantleSelectorOpen}
                onClose={handleCloseMantleSelector}
                onSelectMantle={handleSelectMantle}
            />
        </ContentBlock>
    );
};

export default MantleBoost;
