import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import './Lost.scss';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';

import ROUTES from '$/constants/routes';
import GameplayService from '$/services/Wars/GameplayService';
import { cleanupGameplay } from '$/store/actions/wars.actions';

const Lost: FC = ({}) => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const closeGame = () => {
        navigate(ROUTES.FIGHT);
        GameplayService.leaveGame();
        dispatch(cleanupGameplay());
    };

    const { t } = useTranslation();
    return (
        <div className="lost">
            <div className="lost__content">
                <div className="lost__img-text mb-5">
                    <img src="ducks/lost.svg" alt="lost" />
                </div>
                <div className="lost__next-time mt-5">{t('fight.next_time')}</div>
                <div role="button" tabIndex={-1} className="lost__btn mt-4" onClick={closeGame} onKeyPress={closeGame}>
                    {t('fight.play_one_more')}
                </div>
            </div>
        </div>
    );
};

export default Lost;
