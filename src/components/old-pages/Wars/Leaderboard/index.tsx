import React, { FC, useEffect } from 'react';
import { Trans } from 'react-i18next';
import { Link } from 'react-router-dom';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';

import type { WarsState } from '$shared/types';

import type { RootState } from '$/store';
import { loadFarms } from '$/store/actions/wars.actions';
import FarmsStatsService from '$/services/Wars/FarmsStatsService';

import PageLoader from '../../../common/PageLoader';
import FarmCard, { FormCardRowsFn } from '../components/FarmCard';
import classes from '../Farms/Farms.module.sass';

const Leaderboard: FC = () => {
    const dispatch = useDispatch();
    const wars = useSelector<RootState>((state) => state.wars, shallowEqual) as WarsState;
    const rowsFn: FormCardRowsFn = (farm) => {
        const stats = FarmsStatsService.getFarmStats(farm.contract, wars);
        return [
            { title: 'fight.players_count', value: stats.players },
            { title: 'fight.ducks_count', value: stats.ducksCount },
            { title: 'fight.total_wins_lap', value: stats.wins },
            // { title: 'fight.total_earned_lap', value: LapService.format(stats.earned) },
        ];
    };

    useEffect(() => {
        if (!wars.farms) dispatch(loadFarms());
        // eslint-disable-next-line
    }, [dispatch]);

    if (wars.farms === null) return <PageLoader />;

    const farms = wars.farms.slice().sort((prev, next) => {
        const prevStats = FarmsStatsService.getFarmStats(prev.contract, wars);
        const nextStats = FarmsStatsService.getFarmStats(next.contract, wars);

        // eslint-disable-next-line no-nested-ternary
        return prevStats.wins === nextStats.wins
            ? prevStats.players === nextStats.players
                ? prev.contract.localeCompare(next.contract)
                : nextStats.players - prevStats.players
            : nextStats.wins - prevStats.wins;
    });

    return (
        <div className={classes.root}>
            <div className={classes.head}>
                <div className={classes.head__left}>
                    <h2 className={classes.head__title}>
                        <Trans i18nKey="fight.leaderboard_farm_title" />
                    </h2>
                    <div className={classes.head__text}>
                        <Trans i18nKey="fight.leaderboard_farms_text" />
                    </div>
                </div>
                <Link className={`${classes.back} btn btn-primary btn-lg`} to="/promo/fight">
                    <Trans i18nKey="fight.back_to_menu" />
                </Link>
            </div>
            <div className={classes.list}>
                {farms.map((farm, idx) => (
                    <FarmCard
                        key={farm.contract}
                        farm={farm}
                        rowsFn={rowsFn}
                        button="fight.choose_farm_button"
                        actionComponent={<h2>#{idx + 1}</h2>}
                    />
                ))}
            </div>
        </div>
    );
};

export default React.memo(Leaderboard);
