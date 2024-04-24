import './Victory.scss';
import { Trans, useTranslation } from 'react-i18next';
import React, { FC, useEffect } from 'react';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';

import type { WarsState } from '$shared/types';

import TooltipItem from '$/components/old-pages/Portfolio/components/TooltipItem';
import useTimer from '$/components/old-pages/Wars/Tournament/TournamentAside/useTimer';
import { loadGameData } from '$/store/actions/wars.actions';

interface VictoryProps {
    closeGame: () => void;
}
const Victory: FC<VictoryProps> = (props) => {
    const { t } = useTranslation();
    const dispatch = useDispatch();
    const wars = useSelector((state) => (state as { wars: unknown }).wars, shallowEqual) as WarsState;
    const interval = useTimer(wars.endDate);
    const estReward = Math.trunc((wars.playersStats.winsFactor / wars.poolWinsFactor) * (wars.budget * 12) * 1e8) / 1e8;

    useEffect(() => {
        dispatch(loadGameData(true));
        // eslint-disable-next-line no-underscore-dangle
    }, [dispatch, wars._id]);

    return (
        <div className="victory">
            <div className="victory__content">
                <div className="victory__img-text">
                    <img src="ducks/victory.svg" alt="victory" />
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
                            <div className="choose-duck-info__el__value">{wars.budget * 12}&nbsp;$vEGG</div>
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
                                {wars.playersStats.winsFactor <= 0
                                    ? 0
                                    : wars.poolWinsFactor < 20_000
                                    ? 'N/A'
                                    : estReward}
                            </div>
                        </div>
                    </TooltipItem>
                </div>
                <div className="victory__prize mt-3">{t('fight.fight_prize_text')}</div>
                <button type="button" className="btn mt-4 mb-4" onClick={props.closeGame}>
                    {t('fight.back_to_menu')}
                </button>
            </div>
        </div>
    );
};

export default Victory;
