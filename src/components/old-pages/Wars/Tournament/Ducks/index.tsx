import React, { FC, useEffect, useState } from 'react';
import { Trans } from 'react-i18next';
import { Link } from 'react-router-dom';
import { shallowEqual, useSelector } from 'react-redux';

import type { IDucksStatsItem } from '$shared/types';

import type { RootState } from '$/store';
import GameApiService from '$/services/Wars/GameApiService';
import Preloader from '$/components/common/Preloader';

import DuckWithStats from './DuckWithStats';
import classes from './Ducks.module.sass';

enum DucksTab {
    CurrentRound,
    Overall,
}

const Ducks: FC = () => {
    const auth = useSelector<RootState>((state) => state.auth, shallowEqual) as RootState['auth'];
    const [ducksStats, setDucksStats] = useState<IDucksStatsItem[] | null>(null);
    const [activeTab, setActiveTab] = useState<DucksTab>(DucksTab.CurrentRound);
    const tabs = [DucksTab.CurrentRound, DucksTab.Overall];
    const overallStats: IDucksStatsItem | null = !ducksStats
        ? null
        : ducksStats.reduce(
              (acc, duck) => {
                  // eslint-disable-next-line no-param-reassign
                  acc.wins += duck.wins || 0;
                  // eslint-disable-next-line no-param-reassign
                  acc.draw += duck.draw || 0;
                  // eslint-disable-next-line no-param-reassign
                  acc.games += duck.games || 0;
                  // eslint-disable-next-line no-param-reassign
                  acc.loses += duck.loses || 0;
                  // eslint-disable-next-line no-param-reassign
                  acc.earned += duck.earned || 0;
                  return acc;
              },
              {
                  earned: 0,
                  games: 0,
                  wins: 0,
                  draw: 0,
                  loses: 0,
                  assetId: '',
                  name: '',
                  _id: '',
                  lvl: -1,
                  selectedFarm: '',
              },
          );

    const orderBy = (left: IDucksStatsItem, right: IDucksStatsItem) =>
        // eslint-disable-next-line no-nested-ternary
        left.earned === right.earned
            ? right.wins === left.wins
                ? right.games - left.games
                : right.wins - left.wins
            : right.earned - left.earned;

    const onChangeTab = (tab: DucksTab) => {
        setActiveTab(tab);
        setDucksStats(null);
        const statsPromise =
            tab === DucksTab.CurrentRound
                ? GameApiService.fetchDucksCurrentLapStats()
                : GameApiService.fetchDucksOverallStats();
        statsPromise.then((ducksResponse) => setDucksStats(ducksResponse));
    };

    useEffect(() => {
        GameApiService.fetchDucksCurrentLapStats().then((ducksResponse) => setDucksStats(ducksResponse));
    }, []);

    return (
        <div className={classes.root}>
            <div className="tabs">
                <div className={`tabs__tabs ${classes.tabs}`}>
                    {tabs.map((tab) => (
                        <div
                            role="button"
                            tabIndex={-1}
                            key={tab}
                            onClick={() => onChangeTab(tab)}
                            onKeyPress={() => onChangeTab(tab)}
                            className={`tabs__tab ${classes.tab} ${tab === activeTab ? 'tabs__tab_active' : ''}`}
                        >
                            <Trans i18nKey={`fight.ducks_tab_${DucksTab[tab]}`} />
                        </div>
                    ))}
                </div>
                <div className="tabs__contents">
                    <div className="tabs__content">
                        {/* eslint-disable-next-line no-nested-ternary */}
                        {ducksStats === null ? (
                            <Preloader
                                className={classes.preloader}
                                subText="rebirth.loading"
                                textClass="mt-4"
                                svgClass="mt-5"
                            />
                        ) : ducksStats.length === 0 ? (
                            <div className={classes.empty}>
                                <h2>
                                    <Trans i18nKey="fight.my_ducks_empty" />
                                </h2>
                                <Link className="btn btn-lg btn-primary" to={`/portfolio/${auth.address}`}>
                                    <Trans i18nKey="sidebar.nav.portfolio" />
                                </Link>
                            </div>
                        ) : (
                            <div className={classes.list}>
                                {overallStats && <DuckWithStats overall duck={overallStats} />}

                                {ducksStats.sort(orderBy).map((duck) => (
                                    <DuckWithStats duck={duck} key={duck.assetId} />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Ducks;
