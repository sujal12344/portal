import React from 'react';
import { useTranslation } from 'react-i18next';

import useInGameCards from './hooks';

const InGameNumbers = (): JSX.Element => {
    const { t } = useTranslation();
    const cards = useInGameCards();

    return (
        <div className="landing-page__inGame inGame landing-page-event">
            <div className="ui-container inGame__container ">
                <div className="inGame__cell inGame__cell--title landing-page-event">
                    <div className="inGame__title">{t('landing_main.in_game.title')}</div>
                </div>
                {cards.map((card, i) => (
                    <div className="inGame__cell inGame__cell--card" key={card.title}>
                        <div className="inGame__card landing-page-in-numbers-event">
                            <div className="inGame__card-iw">
                                <div className="inGame__card-title">
                                    {card.title}
                                    {card.subTitle && <span className="inGame__card-subTitle">{card.subTitle}</span>}
                                </div>
                                <div className="inGame__card-desc">
                                    {t(`landing_main.in_game.c${i + 1}`)
                                        .split('\n')
                                        .filter(Boolean)
                                        .map((str) => (
                                            <span className="inGame__card-desc-row" key={str}>
                                                {str}
                                            </span>
                                        ))}
                                </div>
                                {!!card.imgSrc && <img className="inGame__card-image" src={card.imgSrc} alt="img" />}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default InGameNumbers;
