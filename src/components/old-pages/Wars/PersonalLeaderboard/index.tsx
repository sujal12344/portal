import React, { FC, useEffect } from 'react';
import { Trans } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import type { WarsState } from '$shared/types';

import type { RootState } from '$/store';
import { LOAD_LEADERBOARD } from '$/store/actions/wars.actions';
import formatAddress from '$/utils/formatAddress';

import PageLoader from '../../../common/PageLoader';
import classes from './PersonalLeaderboard.module.sass';

const PersonalLeaderboard: FC = () => {
    const dispatch = useDispatch();
    const wars = useSelector<RootState>((state) => state.wars) as WarsState;
    const auth = useSelector<RootState>((state) => state.auth) as { address: string };

    useEffect(() => {
        dispatch({ type: LOAD_LEADERBOARD });
    }, [dispatch]);

    if (!wars.leaderboard) return <PageLoader />;

    return (
        <div className={classes.root}>
            <div className={classes.space} />
            <div className={classes.content}>
                <h2>
                    <Trans i18nKey="fight.leaderboard" />
                </h2>
                <div className={classes.list}>
                    {wars.leaderboard.map((item) => (
                        <div
                            className={`stats-item ${auth.address === item.address ? classes.marked : ''}`}
                            key={item.address}
                        >
                            <div className="stats-item__title">
                                {item.position}.&nbsp;{formatAddress(item.address, 4)}
                            </div>
                            <div className="stats-item__space" />
                            <div className="stats-item__value">
                                {item.points || 0} <Trans i18nKey="fight.wins" />
                            </div>
                        </div>
                    ))}
                </div>
                <div className={classes.action__container}>
                    <Link to="/promo/fight" className={`${classes.action} btn btn-primary btn-lg`}>
                        <Trans i18nKey="fight.go_back" />
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default PersonalLeaderboard;
