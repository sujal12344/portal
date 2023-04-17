import React, { FC, useState } from 'react';
import { Trans } from 'react-i18next';

import type { IPlayerState, WarsState } from '$shared/types';

import { ROUTES } from '$/constants';
import history from '$/services/history';
import GameApiService from '$/services/Wars/GameApiService';
import FarmsStatsService from '$/services/Wars/FarmsStatsService';

import classes from './Tournament.module.sass';
import FarmCard, { FormCardRowsFn } from '../components/FarmCard';
import Ducks from './Ducks';
import AutoFarmSelectCheckbox from './AutoFarmSelectCheckbox';

enum TournamentContentTab {
    Farm,
    Ducks,
}

interface TournamentContentProps {
    wars: WarsState;
    playerState: IPlayerState | null;
    updatePlayerState: (state: IPlayerState) => void;
}

const TournamentContent: FC<TournamentContentProps> = ({ wars, playerState, updatePlayerState }) => {
    if (!wars.farm) {
        throw new Error();
    }

    const [activeTab, setActiveTab] = useState<TournamentContentTab>(TournamentContentTab.Farm);

    const tabs = [TournamentContentTab.Farm, TournamentContentTab.Ducks];

    const rowsFn: FormCardRowsFn = (farm) => {
        const stats = FarmsStatsService.getFarmStats(farm.contract, wars);
        return [
            { title: 'fight.players_count', value: stats.players.toString(10) },
            { title: 'fight.ducks_count', value: stats.ducksCount.toString(10) },
        ];
    };

    const toggleAutoSelect = () => {
        if (!playerState || !wars?.farm?.contract) return;
        GameApiService.toggleAutoSelectFarm(playerState.autoSelectFarm ? null : wars.farm.contract).then(() =>
            GameApiService.fetchPlayerState().then(updatePlayerState),
        );
    };

    return (
        <div className={`tabs ${classes.inner}`}>
            <div className="tabs__tabs">
                {tabs.map((tab) => (
                    // eslint-disable-next-line jsx-a11y/click-events-have-key-events,jsx-a11y/no-static-element-interactions
                    <div
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`tabs__tab ${tab === activeTab ? 'tabs__tab_active' : ''}`}
                    >
                        <Trans i18nKey={`fight.tournament_tab_${TournamentContentTab[tab]}`} />
                    </div>
                ))}
            </div>

            <div className="tabs__contents">
                {activeTab !== TournamentContentTab.Farm ? null : (
                    <div className="tabs__content tabs__content--active">
                        <FarmCard
                            rowsFn={rowsFn}
                            farm={wars.farm}
                            button="fight.farms_ranking"
                            widgetComponent={
                                playerState &&
                                playerState.ducksCount && (
                                    <AutoFarmSelectCheckbox
                                        checked={Boolean(playerState.autoSelectFarm)}
                                        onChange={toggleAutoSelect}
                                    />
                                )
                            }
                            onClick={() => history.push(ROUTES.FARMS_LEADERBOARD)}
                        />
                    </div>
                )}

                {activeTab !== TournamentContentTab.Ducks ? null : (
                    <div className="tabs__content tabs__content--active">
                        <Ducks />
                    </div>
                )}
            </div>
        </div>
    );
};

export default TournamentContent;
