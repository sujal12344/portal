import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

import { isDevEnv } from '$shared/utils';

import Button from '$/components/common/Button';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import DuckEggCapacityModal from '$/components/modals/DuckEggCapacityModal';
import { ROUTES } from '$/constants';
import useFetchDuckUnlockTime from '$/hooks/duck/useFetchDuckUnlockTime';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useWindowSize from '$/hooks/useWindowSize';
import { formatTimer } from '$/utils/formatTimer';
import useDuckHuntDetailsV2 from '$/hooks/duck/useHuntDetailsV2';

import ContentBlock from '../../components/ContentBlock';
import StatisticItem from '../../components/StatisticItem';
import st from './InDuckHunt.module.scss';
import qrCodeImg from './assets/qr-code.svg';
import { useDuckHuntHandlers, useUnlockData } from './hooks';

interface IProps {
    onlyInHunt: boolean;
}

const InDuckHunt: FC<IProps> = ({ onlyInHunt }) => {
    const { t } = useTranslation();
    const { nftId } = useParams<{ nftId: duckId }>();
    const { userAddress } = useAuth();
    const { isDesktop } = useWindowSize();
    const { data } = useDuckHuntDetailsV2(nftId);
    const {
        hunt: {
            dailyLimit = 0,
            totalCapacity = 0,
            rechargeBonusCapacity = 0,
            laidEggs = 0,
            maxRadius = 0,
            initialTotalCapacity = 0,
            canBeUnstakenAt = null,
        } = {},
        huntPower,
    } = data ?? {};
    const unlockTime = useFetchDuckUnlockTime(nftId, userAddress);
    const { canBeRequestedForUnstake, canBeUnstaked, unlockTimer, showUnstakeButton, showRequestUnstakeButton } =
        useUnlockData({ canBeUnstakenAt, canRequestToUnstake: unlockTime });
    const { handleUnlock, handleRequestUnlock, loading } = useDuckHuntHandlers();
    const [isOpen, setIsOpen] = useState(false);
    const openModal = useEffectiveCallback(() => setIsOpen(true));
    const eggsCapacity = `${Math.max(totalCapacity - laidEggs, 0)}/${totalCapacity}`;
    return (
        <div className={st.container}>
            {isOpen && (
                <DuckEggCapacityModal
                    currentCapacity={rechargeBonusCapacity}
                    initialTotalCapacity={initialTotalCapacity}
                    duckId={nftId}
                    isOpen={isOpen}
                    setIsOpen={setIsOpen}
                >
                    <StatisticItem
                        title="duckpage.main_tab.in_duck_hunt.statistics.eggs_capacity"
                        value={eggsCapacity}
                    />
                </DuckEggCapacityModal>
            )}

            <ContentBlock>
                <Title as="p" size="h3" className={st.title}>
                    {t('duckpage.main_tab.in_duck_hunt.title')}
                </Title>

                <StatisticItem
                    title="duckpage.main_tab.in_duck_hunt.statistics.hunt_power"
                    value={Number(huntPower).toFixed(0)}
                />
                <StatisticItem title="duckpage.main_tab.in_duck_hunt.statistics.eggs_per_day" value={dailyLimit} />
                <StatisticItem title="duckpage.main_tab.in_duck_hunt.statistics.eggs_capacity" value={eggsCapacity} />
                <StatisticItem
                    title="duckpage.main_tab.in_duck_hunt.statistics.radius"
                    value={t('duckpage.main_tab.in_duck_hunt.statistics.km', { value: (maxRadius / 1000).toFixed(2) })}
                />
                {/* <StatisticItem title="duckpage.main_tab.in_duck_hunt.statistics.recharge_daily_limits" value={10} /> */}
                {/* <StatisticItem title="duckpage.main_tab.in_duck_hunt.statistics.recharge_capacity_limit" value={5} /> */}
                {showUnstakeButton ? (
                    <StatisticItem
                        title="duckpage.main_tab.in_duck_hunt.statistics.can_be_unlocked"
                        value={
                            canBeUnstaked
                                ? t('duckpage.main_tab.in_duck_hunt.statistics.now')
                                : formatTimer(unlockTimer)
                        }
                    />
                ) : (
                    <StatisticItem
                        title="duckpage.main_tab.in_duck_hunt.statistics.can_be_requested_to_unlock"
                        value={
                            canBeRequestedForUnstake
                                ? t('duckpage.main_tab.in_duck_hunt.statistics.now')
                                : formatTimer(unlockTimer)
                        }
                    />
                )}
                {/* <StatisticItem title="duckpage.main_tab.in_duck_hunt.statistics.earned" value={0.00123456} /> */}
            </ContentBlock>

            {isDevEnv() ? (
                <>
                    <Button fluid size="big" className={st.btn} color="darkGray" onClick={() => null}>
                        {t('duckpage.main_tab.in_duck_hunt.daily_limit_btn')}
                    </Button>
                    {onlyInHunt && (
                        <Button fluid size="big" className={st.btn} color="darkGray" onClick={openModal}>
                            {t('duckpage.main_tab.in_duck_hunt.total_capacity_btn')}
                        </Button>
                    )}
                </>
            ) : (
                <Button fluid size="big" className={st.btn} color="darkGray" onClick={openModal}>
                    {t('duckpage.main_tab.in_duck_hunt.total_capacity_btn')}
                </Button>
            )}

            {showUnstakeButton && (
                <Button
                    fluid
                    disabled={!canBeUnstaked || loading}
                    size="big"
                    className={st.btn}
                    color="darkGray"
                    onClick={handleUnlock}
                >
                    {t('duckpage.main_tab.in_duck_hunt.unstake_btn')}
                </Button>
            )}

            {showRequestUnstakeButton && (
                <Button
                    fluid
                    disabled={!canBeRequestedForUnstake || loading}
                    size="big"
                    className={st.btn}
                    color="darkGray"
                    onClick={handleRequestUnlock}
                >
                    {t('duckpage.main_tab.in_duck_hunt.request_unstake_btn')}
                </Button>
            )}

            {isDesktop && (
                <div className={st.openOnMobile}>
                    <img src={qrCodeImg} alt="QR Code for Duck Hunt" />

                    <Text size="medium" color="black" className={st.openOnMobileText}>
                        {t('duckpage.main_tab.in_duck_hunt.open_on_mobile')}
                    </Text>
                </div>
            )}

            {!isDesktop && (
                <Button fluid external size="big" className={st.btn} href={ROUTES.HUNT_MAP}>
                    {t('duckpage.main_tab.in_duck_hunt.play_btn')}
                </Button>
            )}
        </div>
    );
};

export default InDuckHunt;
