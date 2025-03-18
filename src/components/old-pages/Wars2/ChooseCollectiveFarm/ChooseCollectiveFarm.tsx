import { useEffect, useState } from 'react';
import { Trans } from 'react-i18next';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import './ChooseCollectiveFarm.scss';

import { WarsStage } from '$shared/enums';
import type { IFarmType, IPlayerState } from '$shared/types';
import { DuckWarsLinks } from '$shared/utils/links';

import ExternalLink from '$/components/common/ExternalLink';
import FarmsStatsService from '$/services/Wars/FarmsStatsService';
import GameApiService from '$/services/Wars/GameApiService';
import GameplayService from '$/services/Wars/GameplayService';
import LapService from '$/services/Wars/LapService';
import { apiService } from '$/services/apiService';
import type { RootState } from '$/store';
import { changeFarm, cleanupGameplay, loadFarms, loadGameData } from '$/store/actions/wars.actions';

import PageLoader from '../../../common/PageLoader';
import TooltipItem from '../../Portfolio/components/TooltipItem';
import useTimer from '../../Wars/Tournament/TournamentAside/useTimer';
import type { FormCardRowsFn } from '../../Wars/components/FarmCard';

const ChooseCollectiveFarm = (): JSX.Element => {
    const [playerState, setPlayerState] = useState<IPlayerState | null>(null);
    const wars = useSelector((state: RootState) => state.wars, shallowEqual);
    const dispatch = useDispatch();
    const rowsFn: FormCardRowsFn = (farm) => {
        const stats = FarmsStatsService.getFarmStats(farm.contract, wars);
        return [
            { title: 'fight.players_count', value: stats.players.toString() },
            { title: 'fight.ducks_count', value: stats.ducksCount },
            { title: 'fight.total_wins_lap', value: stats.wins.toString() },
        ];
    };
    const onCardClick = (farm: IFarmType) => {
        dispatch(changeFarm(farm));
    };

    const toggleAutoSelect = () => {
        if (!playerState || !wars?.farm?.contract) return;
        GameApiService.toggleAutoSelectFarm(playerState.autoSelectFarm ? null : wars.farm.contract).then(async () =>
            GameApiService.fetchPlayerState().then(setPlayerState),
        );
    };

    const timeLeftUntilLap = useTimer(wars.endDate);

    useEffect(() => {
        GameApiService.fetchPlayerState().then(setPlayerState);
    }, []);
    useEffect(() => {
        if (wars.stage > WarsStage.Lobby) {
            GameplayService.leaveGame().then();
            dispatch(cleanupGameplay());
            dispatch(loadGameData());
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dispatch]);
    useEffect(() => {
        if (!wars.farms) dispatch(loadFarms());
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dispatch]);
    if (wars.farm) return <Navigate to="/promo/fight" />;
    if (wars.farms === null) return <PageLoader />;

    return (
        <div className="choose-collective-farm pt-4 pb-5 pl-4 pr-4">
            <div className="choose-collective-farm__duck-wars-logo mt-5 pb-5 ml-auto mr-auto">
                <img
                    className="choose-collective-farm__duck-wars-logo__img"
                    src="/ducks/duck-wars-logo.svg"
                    alt="logo"
                />
            </div>
            <div className="divteste">
                <ExternalLink href={DuckWarsLinks.HowSendDuckInWars} className="guide-link">
                    <Trans i18nKey="fight.guide_link" />
                </ExternalLink>
                <div className="choose-collective-farm-info mt-4 mb-4 pt-4 pb-4 pl-4 pr-4">
                    <span id="tour-farm-1">
                        <TooltipItem content={<Trans i18nKey="fight.tooltip_lap_ends_in" />} id="tooltip_lap_ends_in">
                            <div className="choose-collective-farm-info__el">
                                <div className="choose-collective-farm-info__el__title">
                                    <Trans i18nKey="fight.tournament_time_left_until_lap" />
                                </div>
                                <div className="choose-collective-farm-info__el__value">{timeLeftUntilLap}</div>
                            </div>
                        </TooltipItem>
                        <div className="choose-collective-farm-info__el">
                            <div className="choose-collective-farm-info__el__title">
                                <Trans i18nKey="fight.total_matches" />
                            </div>
                            <div className="choose-collective-farm-info__el__value">{wars.wins}</div>
                        </div>
                        <TooltipItem content={<Trans i18nKey="fight.tooltip_reward_pool" />} id="tooltip_reward_pool">
                            <div className="choose-duck-info__el">
                                <div className="choose-duck-info__el__title">
                                    <Trans i18nKey="fight.tournament_round_pool" />
                                </div>
                                <div className="choose-duck-info__el__value">{wars.budget * 12}&nbsp;$vEGG</div>
                            </div>
                        </TooltipItem>
                    </span>

                    <TooltipItem
                        content={<Trans i18nKey="fight.tooltip_current_fight_prize" />}
                        id="tooltip_tokens_earned"
                    >
                        <div className="choose-collective-farm-info__el">
                            <div className="choose-collective-farm-info__el__title">
                                <Trans i18nKey="fight.tournament_round_prize" />
                            </div>
                            <div className="choose-collective-farm-info__el__value">
                                ~
                                {LapService.format(
                                    LapService.calculatePrize(
                                        wars.base,
                                        wars.coefficient,
                                        wars.subSum,
                                        wars.budget,
                                        wars.winsFactor,
                                        10,
                                    ) /
                                        4 /
                                        5,
                                )}{' '}
                                $vEGG
                            </div>
                        </div>
                    </TooltipItem>
                </div>
            </div>
            <div>
                <div className="choose-collective-farm__mid-text pt-4">
                    <Trans i18nKey="fight.choose_farm_title" />
                </div>
                {!playerState || !playerState.ducksCount ? (
                    <br />
                ) : (
                    <label className="choose-collective-farm__automatically-join pt-3 mb-4">
                        <input
                            type="checkbox"
                            className="mr-1"
                            checked={!!playerState.autoSelectFarm}
                            onChange={toggleAutoSelect}
                        />
                        <span style={{ color: '#222426' }}>
                            <Trans i18nKey="fight.auto_farm_select" />
                        </span>
                    </label>
                )}
                <div className="choose-collective-farm__farms">
                    {wars.farms &&
                        wars.farms.map((farm) => (
                            <div key={farm.contract} className="choose-collective-farm__farms__card">
                                <div
                                    className="choose-collective-farm__farms__card__cover"
                                    style={{ backgroundImage: `url(${farm.cover})` }}
                                />
                                <div className="choose-collective-farm__farms__card__content-title pl-3 pr-3 pt-3 pb-2">
                                    <span>{apiService.plainText(farm.title)}</span>
                                    <a href={farm.socials[0].link}>
                                        Chat
                                        <i className="fa fa-external-link-alt ml-1" />
                                    </a>
                                </div>
                                {rowsFn(farm).map((item) => (
                                    <div
                                        className="choose-collective-farm__farms__card__content pl-3 pr-3"
                                        key={item.value}
                                    >
                                        <div className="choose-collective-farm__farms__card__content__title">
                                            <Trans i18nKey={item.title} />
                                        </div>
                                        <div className="choose-collective-farm__farms__card__content__space" />
                                        <div className="choose-collective-farm__farms__card__content__value">
                                            {item.value}
                                        </div>
                                    </div>
                                ))}
                                <hr />
                                <button
                                    type="button"
                                    className="btn mr-3 ml-3 mb-3 pt-2 pb-2"
                                    onClick={() => onCardClick(farm)}
                                >
                                    <Trans i18nKey="fight.choose_farm_button" />
                                </button>
                            </div>
                        ))}
                </div>
            </div>
        </div>
    );
};
export default ChooseCollectiveFarm;
