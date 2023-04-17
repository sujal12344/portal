import './ChooseDuck.scss';
import React, { useEffect, useRef, useState } from 'react';
import { Trans } from 'react-i18next';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import { Redirect } from 'react-router';
import ReCAPTCHA from 'react-google-recaptcha';

import type { IDuckType, WarsState, IPlayerState, IDuckTypeExtended } from '$shared/types';
import { WarsResponseMessage, WarsStage } from '$shared/enums';
import { DUCK_COLORS } from '$shared/constants';
import { checkIsWhitelisted } from '$shared/domain/whitelist';
import { calculateSuspensionTime } from '$shared/services/wars/utils/suspension';

import { cleanupGameplay, loadGameData, UPDATE_DUCK } from '$/store/actions/wars.actions';
import GameApiService from '$/services/Wars/GameApiService';
import GameplayService from '$/services/Wars/GameplayService';
import CaptchaService from '$/services/Wars/CaptchaService';
import { debounce } from '$/services/utils';
import ducksService from '$/services/api/ducks';
import helperService from '$/services/api/helper';
import history from '$/services/history';

import TooltipItem from '../../Portfolio/components/TooltipItem';
import useTimer from '../../Wars/Tournament/TournamentAside/useTimer';
import Ducks from '../../Wars/Tournament/Ducks';
import Preloader from '../../../common/Preloader';
import classes from '../../Wars/Tournament/Ducks/Ducks.module.sass';

enum ChooseDuckTab {
    Farm,
    My,
    Stats,
}

const ducksOrderBy = (leftDuck: IDuckType, rightDuck: IDuckType) =>
    // eslint-disable-next-line no-nested-ternary
    leftDuck.rentedBy?.length && rightDuck.rentedBy?.length
        ? 0
        : // eslint-disable-next-line no-nested-ternary
        leftDuck.rentedBy?.length
        ? 1
        : rightDuck.rentedBy?.length
        ? -1
        : rightDuck.lvl - leftDuck.lvl;

const filterDucks = (ducks: IDuckTypeExtended[], tab: ChooseDuckTab, address: string) =>
    !ducks ? [] : ducks.filter(({ owner }) => (tab === ChooseDuckTab.Farm ? owner !== address : owner === address));

const ChooseDuck = (): JSX.Element => {
    const [playerState, setPlayerState] = useState<IPlayerState | null>(null);
    const auth = useSelector((state) => (state as any).auth, shallowEqual);
    const wars = useSelector((state) => (state as any).wars, shallowEqual) as WarsState;
    const [captchaChallengePassed, setCaptchaChallengePassed] = useState(checkIsWhitelisted(auth?.address));
    const [refreshLaps, setRefreshLaps] = useState<number>(0);

    const dispatch = useDispatch();
    const interval = useTimer(wars.endDate);
    const [activeTab, setActiveTab] = useState<ChooseDuckTab>(ChooseDuckTab.Farm);
    const [ducks, setDucks] = useState<IDuckTypeExtended[] | null>(null);
    const cfDucks = filterDucks(ducks || [], ChooseDuckTab.Farm, auth.address);
    const userDucks = filterDucks(ducks || [], ChooseDuckTab.My, auth.address);
    const filteredDucks = filterDucks(ducks || [], activeTab, auth.address);

    const toggleAutoSelect = () => {
        if (!playerState || !wars?.farm?.contract) return;
        GameApiService.toggleAutoSelectFarm(playerState.autoSelectFarm ? null : wars.farm.contract).then(() =>
            GameApiService.fetchPlayerState().then(setPlayerState),
        );
    };

    const fetchDucks = () => {
        GameApiService.fetchAvailableDucks(CaptchaService.getVerification() as string).then(
            (ducksData: IDuckTypeExtended[]) => {
                ducksData.forEach((duck) => {
                    const params = ducksService.getDuckParametersFromGenotype(duck.name, {
                        assetId: duck.assetId,
                    }) as any;
                    // eslint-disable-next-line no-param-reassign
                    duck.backgroundColor = `#${DUCK_COLORS[params.color]}`;
                    // eslint-disable-next-line no-param-reassign
                    duck.backgroundImage = `url(${params.duckDetails.image})`;
                    // eslint-disable-next-line no-param-reassign
                    duck.rarity = +duck.rarity.toFixed(1);
                    // eslint-disable-next-line no-param-reassign
                    duck.name = duck.name.split('DUCK-')[1];
                });
                setDucks(ducksData.sort(ducksOrderBy));
            },
        );
    };

    const onCaptchaChange = (token: string | null) => {
        if (!token) return;
        CaptchaService.setVerificationToken(token);
        setCaptchaChallengePassed(true);
        globalThis.CHOOSE_DUCK_CAPTCHA_TIMEOUT = setTimeout(() => setCaptchaChallengePassed(false), 110_000);
        fetchDucks();
    };

    const tryChooseDuck = async (duck: IDuckType) => {
        GameplayService.hasPlayerSignedMatch = false;
        if (duck.rentedBy && duck.rentedBy.length > 0) return;
        const verification = CaptchaService.getVerification();
        if (!verification && !checkIsWhitelisted(auth.address)) throw new Error('there is no captcha challenge passed');

        const suspendedTime = await GameApiService.fetchSuspendedCacheData(auth.address);
        if (!suspendedTime) {
            const onDuckSelected = () => {
                dispatch({ type: UPDATE_DUCK, payload: duck });
                history.push('/promo/fight/gameplay');
            };
            GameApiService.tryChooseDuck(duck.assetId, verification as string).then(onDuckSelected, (error) => {
                fetchDucks();
                if (error.response.data.error === WarsResponseMessage.AlreadyTaken) {
                    // eslint-disable-next-line no-alert
                    alert('This duck has already been chosen.');
                } else if (error.response.data.error === WarsResponseMessage.AnotherRented) {
                    // eslint-disable-next-line no-alert
                    alert(
                        'You previously chose a duck and left the game. Wait until the game has ended to choose another one!',
                    );
                } else {
                    // eslint-disable-next-line no-alert, no-lonely-if
                    if (window.confirm('Something went wrong whilst trying to choose a duck. Reload the page?')) {
                        window.location.reload();
                    }
                }
            });
        } else {
            // eslint-disable-next-line no-alert
            alert(
                `You have been suspended from the game for a limited period of 15 minutes. This occurs when you left a previously active game. Suspension time left: ${calculateSuspensionTime(
                    suspendedTime,
                )} minute(s).`,
            );
        }
    };

    const debounceFetchDucks = useRef(debounce(fetchDucks, 3000, true)).current;

    useEffect(
        () => () => {
            if (globalThis.CHOOSE_DUCK_CAPTCHA_TIMEOUT) clearTimeout(globalThis.CHOOSE_DUCK_CAPTCHA_TIMEOUT);
        },
        [],
    );

    useEffect(() => {
        if (!wars.farm) return;
        if (captchaChallengePassed) fetchDucks();
    }, [captchaChallengePassed, wars.farm]);

    useEffect(() => {
        GameApiService.fetchPlayerState().then(setPlayerState);
        setActiveTab(ChooseDuckTab.Farm);
    }, []);
    useEffect(() => {
        if (wars.stage > WarsStage.Lobby) {
            GameplayService.leaveGame().then();
            dispatch(cleanupGameplay());
            dispatch(loadGameData());
        }
        // eslint-disable-next-line
    }, [dispatch]);

    useEffect(() => {
        setRefreshLaps(refreshLaps + 1);
        // eslint-disable-next-line
    }, [wars, captchaChallengePassed]);

    if (wars.stage === WarsStage.Loading) return <Preloader />;

    if (!wars.farm) return <Redirect to="/promo/fight/farms" />;

    const estReward = Math.trunc((wars.playersStats.winsFactor / wars.poolWinsFactor) * (wars.budget * 12) * 1e8) / 1e8;

    return (
        <div className="choose-duck pt-4 pb-5 pl-4 pr-4">
            <div className="choose-duck__duck-wars-logo mt-5 pb-5 ml-auto mr-auto">
                <img className="choose-duck__duck-wars-logo__img" src="/ducks/duck-wars-logo.svg" alt="logo" />
            </div>
            <div className="choose-duck-info mt-4 mb-4 ml-auto mr-auto  pt-4 pb-4 pl-4 pr-4">
                <TooltipItem content={<Trans i18nKey="fight.tooltip_lap_ends_in" />} id="tooltip_lap_ends_in">
                    <div className="choose-duck-info__el">
                        <div className="choose-duck-info__el__title">
                            <Trans i18nKey="fight.tournament_time_left_until_lap" />
                        </div>
                        <div className="choose-duck-info__el__value">{interval}</div>
                    </div>
                </TooltipItem>
                <TooltipItem content={<Trans i18nKey="fight.tooltip_reward_pool" />} id="tooltip_reward_pool">
                    <div className="choose-duck-info__el">
                        <div className="choose-duck-info__el__title">
                            <Trans i18nKey="fight.tournament_round_pool" />
                        </div>
                        <div className="choose-duck-info__el__value">
                            {wars.budget * 12}&nbsp;$CF
                            {/* <img src="/ducks/egg-token-smooth.svg" alt="token" /> */}
                        </div>
                    </div>
                </TooltipItem>
                <div className="choose-duck-info__el">
                    <div className="choose-duck-info__el__title">
                        <Trans i18nKey="fight.total_matches" />
                    </div>
                    <div className="choose-duck-info__el__value">{wars.wins}</div>
                </div>
                <div className="choose-duck-info__el">
                    <div className="choose-duck-info__el__title">
                        <Trans i18nKey="fight.wins" />
                    </div>
                    <div className="choose-duck-info__el__value">{wars.playersStats.wins}</div>
                </div>

                <TooltipItem content={<Trans i18nKey="fight.tooltip_tokens_earned" />} id="tooltip_tokens_earned">
                    <div className="choose-duck-info__el">
                        <div className="choose-duck-info__el__title">
                            <Trans i18nKey="fight.tokens_earned_estimated" />
                        </div>
                        <div className="choose-duck-info__el__value">
                            {/* eslint-disable-next-line no-nested-ternary */}
                            {wars.playersStats.winsFactor <= 0 ? 0 : wars.poolWinsFactor < 20_000 ? 'N/A' : estReward}
                        </div>
                    </div>
                </TooltipItem>
            </div>

            {!captchaChallengePassed ? (
                <div className="choose-duck__captcha">
                    <h2>Resolve the captcha to continue</h2>
                    <ReCAPTCHA sitekey="6LfIgfUcAAAAAPpxoB8KdaD2EfSqYRPgQfRvg4CM" onChange={onCaptchaChange} />
                </div>
            ) : (
                <>
                    {!playerState || !playerState.ducksCount ? (
                        <br />
                    ) : (
                        <label className="choose-collective-farm__automatically-join mb-4">
                            <input
                                type="checkbox"
                                className="mr-1"
                                checked={!!playerState.autoSelectFarm}
                                onChange={toggleAutoSelect}
                            />
                            <span>
                                <Trans i18nKey="fight.auto_farm_select" />
                            </span>
                        </label>
                    )}

                    <div className="choose-duck__tabs-and-ducks">
                        <ul className="choose-duck__tabs">
                            {filteredDucks.length === 0 ? null : (
                                <button
                                    type="button"
                                    onClick={() => {
                                        debounceFetchDucks();
                                    }}
                                    className="choose-duck__refresh"
                                />
                            )}
                            {cfDucks.length === 0 ? null : (
                                <li
                                    className={`choose-duck__tabs__tab ${
                                        activeTab === ChooseDuckTab.Farm ? 'active' : ''
                                    }`}
                                    onKeyPress={() => {
                                        setActiveTab(ChooseDuckTab.Farm);
                                    }}
                                    onClick={() => {
                                        setActiveTab(ChooseDuckTab.Farm);
                                    }}
                                >
                                    {helperService.plainText(wars.farm.title)}&nbsp;
                                    <Trans i18nKey="fight.farm" />
                                </li>
                            )}
                            {userDucks.length === 0 ? null : (
                                <li
                                    className={`choose-duck__tabs__tab ${
                                        activeTab === ChooseDuckTab.My ? 'active' : ''
                                    }`}
                                    onClick={() => setActiveTab(ChooseDuckTab.My)}
                                    onKeyPress={() => setActiveTab(ChooseDuckTab.My)}
                                >
                                    <Trans i18nKey="fight.my_ducks" />
                                </li>
                            )}
                            <li
                                className={`choose-duck__tabs__tab ${
                                    activeTab === ChooseDuckTab.Stats ? 'active' : ''
                                }`}
                                onClick={() => setActiveTab(ChooseDuckTab.Stats)}
                                onKeyPress={() => setActiveTab(ChooseDuckTab.Stats)}
                            >
                                <Trans i18nKey="fight.ducks_tab_Statistics" />
                            </li>
                        </ul>

                        {/* eslint-disable-next-line no-nested-ternary */}
                        {activeTab === ChooseDuckTab.Stats ? (
                            <Ducks />
                        ) : ducks === null ? (
                            <Preloader
                                topText=""
                                className={classes.preloader}
                                isFullSize={false}
                                subText="rebirth.loading"
                                textClass="mt-4"
                                svgClass="mt-5"
                            />
                        ) : (
                            <div className="choose-duck__ducks">
                                {filteredDucks.map((duck) => (
                                    <div
                                        key={duck.assetId}
                                        role="dialog"
                                        tabIndex={-1}
                                        className="choose-duck__ducks__card"
                                        onClick={() => tryChooseDuck(duck)}
                                        onKeyPress={() => tryChooseDuck(duck)}
                                    >
                                        {!duck.rentedBy?.length ? null : (
                                            <div className="choose-duck__locked">
                                                <Trans i18nKey="fight.locked_in_fight" />
                                            </div>
                                        )}
                                        <div
                                            className="choose-duck__ducks__card__cover"
                                            style={{
                                                backgroundImage: duck.backgroundImage,
                                                backgroundColor: duck.backgroundColor,
                                            }}
                                        >
                                            <div className="choose-duck__ducks__card__cover__rb">
                                                <div className="choose-duck__ducks__card__cover__lvl">
                                                    {duck.lvl} LVL
                                                </div>
                                                <div className="choose-duck__ducks__card__cover__proc">
                                                    +{duck.lvl * 10}%
                                                </div>
                                            </div>
                                            <div className="choose-duck__ducks__card__cover__rt">
                                                <div className="choose-duck__ducks__card__cover__rarity">
                                                    {duck.rarity}% <Trans i18nKey="fight.rarity" />
                                                </div>
                                            </div>
                                            <div className="choose-duck__ducks__card__cover__lb">
                                                <div className="choose-duck__ducks__card__cover__number">
                                                    #{duck.achievements.n && `${duck.achievements.n}`}
                                                </div>
                                                <div className="choose-duck__ducks__card__cover__name">{duck.name}</div>
                                            </div>
                                            <div className="choose-duck__ducks__card__cover__lt">
                                                {duck.achievements.a.length > 0 &&
                                                    duck.achievements.a.map((achievement) => (
                                                        <img
                                                            alt="achievement"
                                                            key={achievement}
                                                            src={`/ducks/achievements/${achievement}.png`}
                                                            className="choose-duck__ducks__card__cover__achievement"
                                                        />
                                                    ))}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export default ChooseDuck;
