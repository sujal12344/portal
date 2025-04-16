import dayjs from 'dayjs';
import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';

import { EGG_DECIMALS } from '$shared/constants';
import { RentalDuckStatus } from '$shared/types/marketplaces';

import Button from '$/components/common/Button';
import Title from '$/components/common/Title';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useReactCountdown from '$/hooks/useReactCountdown';
import useDuckRentHandlers from '$/pages/MarketplaceRental/hooks/useDuckRentHandlers';

import ContentBlock from '../../components/ContentBlock';
import StatisticItem from '../../components/StatisticItem';
import st from './InRental.module.css';
import { IDuckDetailsLocked } from '$shared/types/ducks';
import { WithHuntParams, WithRentalParams } from '$shared/types/hunt';
import { useSetRecoilState } from 'recoil';
import { duckPageRefetchAtom } from '../../config';

interface IProps {
    className?: string;
    data: IDuckDetailsLocked & WithRentalParams & WithHuntParams;
}

const InRental: FC<IProps> = ({ data }) => {
    const { t } = useTranslation();
    const { nftId } = useParams<{ nftId: duckId }>();
    const { userAddress } = useAuth();
    const setTs = useSetRecoilState(duckPageRefetchAtom);
    const {
        hunt: { dailyLimit = 0, totalCapacity = 0, laidEggs = 0, maxRadius = 0 } = {},
        rental: {
            lockDuration = 0,
            rentedAt = null,
            rewardRatio = 0,
            rentedBy = '',
            deposit = 0,
            status = RentalDuckStatus.IDLE,
            owner = '',
        } = {},
    } = data ?? {};
    const { handleClaimBack, handleSendBack } = useDuckRentHandlers();
    const [loading, setLoading] = useState(false);
    const lockExpiration = dayjs(rentedAt).add(lockDuration, 'ms').valueOf();
    const { hours, minutes, days } = useReactCountdown(lockExpiration);

    const handleOnClaimBack = useEffectiveCallback(async () => {
        setLoading(true);
        await handleClaimBack(nftId || '');
        setTs(Date.now());
        setLoading(false);
    });

    const handleOnSendBack = useEffectiveCallback(async () => {
        setLoading(true);
        await handleSendBack(nftId || '');
        setTs(Date.now());
        setLoading(false);
    });

    const eggsCapacity = `${Math.max(totalCapacity - laidEggs, 0)}/${totalCapacity}`;
    const timeLeft = `${days}d ${hours}h ${minutes}m`;
    const isOwner = owner === userAddress;
    const isRenter = rentedBy === userAddress;

    return (
        <div className={st.container}>
            <ContentBlock>
                <Title as="p" size="h3" className={st.title}>
                    {t('duckpage.main_tab.in_rental.title')}
                </Title>
                {status === RentalDuckStatus.IDLE ? (
                    <>{t('duckpage.main_tab.in_rental.no_renter')}</>
                ) : (
                    <>
                        <StatisticItem
                            title="duckpage.main_tab.in_rental.statistics.rented_by"
                            value={
                                <Link to={`/portfolio/${rentedBy}`} className={st.link}>
                                    {`${rentedBy.slice(0, 12)}...${rentedBy.slice(-8)}`}
                                </Link>
                            }
                        />
                        <StatisticItem title="duckpage.main_tab.in_rental.statistics.time_left" value={timeLeft} />
                        <StatisticItem
                            title="duckpage.main_tab.in_rental.statistics.reward_ratio"
                            value={`${rewardRatio}%`}
                        />
                        <StatisticItem
                            title="duckpage.main_tab.in_rental.statistics.duck_deposit"
                            value={`${deposit / EGG_DECIMALS} EGG`}
                        />
                    </>
                )}
            </ContentBlock>

            <ContentBlock>
                <Title as="p" size="h3" className={st.title}>
                    {t('duckpage.main_tab.in_rental.duck_hunt_stats')}
                </Title>

                <StatisticItem
                    title="duckpage.main_tab.in_duck_hunt.statistics.radius"
                    value={t('duckpage.main_tab.in_duck_hunt.statistics.km', { value: (maxRadius / 1000).toFixed(2) })}
                />
                <StatisticItem title="duckpage.main_tab.in_duck_hunt.statistics.eggs_per_day" value={dailyLimit} />
                <StatisticItem title="duckpage.main_tab.in_duck_hunt.statistics.eggs_capacity" value={eggsCapacity} />
            </ContentBlock>

            {isOwner && (status === RentalDuckStatus.RENTED || status === RentalDuckStatus.IDLE) && (
                <Button
                    fluid
                    disabled={lockExpiration > dayjs().valueOf() || loading}
                    size="big"
                    className={st.btn}
                    color="default"
                    onClick={handleOnClaimBack}
                >
                    {t('duckpage.main_tab.in_rental.unstake_btn')}
                </Button>
            )}

            {isRenter && status === RentalDuckStatus.RENTED && (
                <Button
                    fluid
                    disabled={loading}
                    size="big"
                    className={st.btn}
                    color="default"
                    onClick={handleOnSendBack}
                >
                    {t('duckpage.main_tab.in_rental.send_duck_back')}
                </Button>
            )}
        </div>
    );
};

export default InRental;
