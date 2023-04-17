import './NoWinners.scss';
import { useTranslation } from 'react-i18next';
import React, { FC } from 'react';

interface NoWinnersProps {
    closeGame: () => void;
}
const NoWinners: FC<NoWinnersProps> = ({ closeGame }) => {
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
