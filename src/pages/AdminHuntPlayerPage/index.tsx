import cn from 'classnames';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Link, useLocation } from 'react-router-dom';
import { Label } from 'reactstrap';

import { DECIMAL } from '$shared/constants';

import HuntCaughtEggsSearch from '$/components/admin/HuntCaughtEggsSearch';
import Button from '$/components/common/Button';
import ROUTES from '$/constants/routes';
import useHuntPlayerInfo from '$/hooks/hunt/useHuntPlayerInfo';
import usePayPlayerRewards from '$/hooks/hunt/usePayPlayerRewards';
import useRemoveSubmittedCheat from '$/hooks/hunt/useRemoveSubmittedCheat';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { showSuccessMessage } from '$/services/utils';

import st from './AdminHuntPlayerPage.module.css';

const AdminHuntPlayerPage = (): JSX.Element => {
    const { mutateAsync: fetchPlayerInfo, data, isPending } = useHuntPlayerInfo();
    const { mutateAsync: removeCheat } = useRemoveSubmittedCheat();
    const { mutateAsync: payRewards } = usePayPlayerRewards();

    const [address, setAddress] = useState('');

    const navigate = useNavigate();
    const { search } = useLocation();
    const { t } = useTranslation('AdminHuntPlayerPage');

    useEffect(() => {
        const searchParams = new URLSearchParams(search);
        const newAddress = searchParams.getAll('address')[0];

        if (newAddress) {
            setAddress(newAddress);
            fetchPlayerInfo(newAddress);
        }
    }, [search, fetchPlayerInfo]);

    const handleSearch = useEffectiveCallback((searchValue: string) => {
        navigate(`${ROUTES.ADMIN_HUNT_PLAYER}?address=${searchValue}`);
    });

    const onUnblock = useEffectiveCallback(() => {
        removeCheat({ userAddress: address }).then(() => {
            showSuccessMessage(t, 'Removed from cheats');
            fetchPlayerInfo(address);
        });
    });

    const onPay = useEffectiveCallback(() => {
        payRewards({ userAddress: address }).then(() => {
            showSuccessMessage(t, 'Paid successfully');
            fetchPlayerInfo(address);
        });
    });

    return (
        <div className={st.container}>
            <HuntCaughtEggsSearch onSearch={handleSearch} />

            <div className={st.card}>
                <div className={st.raw}>
                    <Label>{t('admin_hunt_player_page.address')} </Label>
                    <Link to={`${ROUTES.ADMIN_HUNT_CAUGHT_EGGS}/?addressId=${address}`}>{address}</Link>
                </div>

                <div className={st.raw}>
                    <Label>{t('admin_hunt_player_page.is_submitted_cheater')} </Label>
                    <span>{data?.isSubmittedCheater ? 'Yes' : 'No'}</span>
                </div>

                <div className={st.raw}>
                    <Label>{t('admin_hunt_player_page.opened_eggs')} </Label>
                    <span>{data?.eggs}</span>
                </div>

                <div className={st.raw}>
                    <Label className={st.notPaid}>{t('admin_hunt_player_page.not_paid_eggs')} </Label>
                    <span className={st.notPaid}>{data?.notPaidEggs}</span>
                </div>

                <div className={st.raw}>
                    <Label>{t('admin_hunt_player_page.paid_reward')} </Label>
                    <span>{((data?.paidReward ?? 0) / DECIMAL.SPICE).toFixed(2)} $SPICE</span>
                </div>
            </div>

            <div className={st.buttons}>
                {data?.isSubmittedCheater && (
                    <Button color="yellow" onClick={onUnblock} className={st.button} disabled={isPending}>
                        {t('admin_hunt_player_page.remove_from_cheats')}
                    </Button>
                )}

                <Button color="rose" onClick={onPay} disabled={isPending || data?.isSubmittedCheater}>
                    {t('admin_hunt_player_page.pay_unpaid_rewards')}
                </Button>
            </div>

            <div className={st.card}>
                <div className={st.tableRow}>
                    <div className={st.td}>{t('admin_hunt_player_page.date')}</div>
                    <div className={st.td}>{t('admin_hunt_player_page.eggs_count')}</div>
                    <div className={st.td}>{t('admin_hunt_player_page.reward')} ($SPICE)</div>
                </div>
                {data?.eggsCalendar?.map((date) => (
                    <div className={st.tableRow} key={date.date}>
                        <div className={st.td}>
                            <Link to={`${ROUTES.ADMIN_HUNT_CAUGHT_EGGS}/?addressId=${address}&date=${date._id}`}>
                                {date._id}
                            </Link>
                        </div>
                        <div className={st.td}>
                            {date.count}
                            {!!date.notPaidEggsCount && (
                                <span className={cn(st.notPaid, st.ml)}>({date.notPaidEggsCount})</span>
                            )}
                        </div>
                        <div className={st.td}>
                            {(date.reward / DECIMAL.SPICE).toFixed(2)}
                            {!!date.notPaidEggsReward && (
                                <span className={cn(st.notPaid, st.ml)}>
                                    ({((date.notPaidEggsReward ?? 0) / DECIMAL.SPICE).toFixed(2)})
                                </span>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AdminHuntPlayerPage;
