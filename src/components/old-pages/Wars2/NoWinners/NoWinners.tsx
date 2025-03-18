import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import './NoWinners.scss';

import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';

import ROUTES from '$/constants/routes';
import GameplayService from '$/services/Wars/GameplayService';
import { cleanupGameplay } from '$/store/actions/wars.actions';

const NoWinners: FC = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const closeGame = () => {
        navigate(ROUTES.FIGHT);
        GameplayService.leaveGame();
        dispatch(cleanupGameplay());
    };

    const { t } = useTranslation();
    return (
        <div className="no-winners">
            <div className="no-winners__content">
                <div className="no-winners__img-text mb-5">
                    <img src="ducks/no-winners.svg" alt="no-winners" />
                </div>
                <div className="no-winners__next-time mt-5">{t('fight.next_time')}</div>
                <div
                    role="button"
                    tabIndex={-1}
                    onClick={closeGame}
                    onKeyPress={closeGame}
                    className="no-winners__btn mt-4"
                >
                    {t('fight.play_one_more')}
                </div>
            </div>
        </div>
    );
};

export default NoWinners;
