import React, { createRef, FC } from 'react';
import { useTranslation } from 'react-i18next';

import useOnEnter from '$/hooks/useOnEnter';

interface IProps {
    question: string;
}

const PokrasSteps: FC<IProps> = (props) => {
    const containerRef = createRef<HTMLDivElement>();
    const isVisible = useOnEnter(containerRef, 0.4);
    const { t } = useTranslation();

    return (
        <>
            <div className={`container ${isVisible ? 'entered' : ''}`} ref={containerRef}>
                <div className="jackpot-description__red container__block-small">{props.question}</div>
            </div>

            <div className="container">
                <div className={`jackpot-steps ${isVisible ? 'entered' : ''}`}>
                    <div className="jackpot-steps__card-wrapper">
                        <div className="jackpot-steps__card">
                            <img alt="spencerx" className="jackpot-steps__image" src="/img/spencerx/step-1.svg" />
                            <div className="jackpot-steps__tag">{t('super_rare.pokras.steps_step_1')}</div>
                            <div className="jackpot-steps__title">{t('super_rare.pokras.steps_step_1_title')}</div>
                            <div className="jackpot-steps__desc">
                                {t('super_rare.pokras.steps_step_1_text')}{' '}
                                <a
                                    rel="noreferrer noopener"
                                    target="_blank"
                                    href="https://help.wavesducks.com/en/articles/5824810-account-how-to-log-in-to-the-game"
                                >
                                    {t('super_rare.pokras.steps_step_1_details')}
                                </a>
                            </div>
                        </div>
                    </div>
                    <div className="jackpot-steps__card-wrapper">
                        <div className="jackpot-steps__card">
                            <img alt="spencerx" className="jackpot-steps__image" src="/img/spencerx/step-3.svg" />
                            <div className="jackpot-steps__tag">{t('super_rare.pokras.steps_step_2')}</div>
                            <div className="jackpot-steps__title">{t('super_rare.pokras.steps_step_2_title')}</div>
                            <div className="jackpot-steps__desc">
                                {t('super_rare.pokras.steps_step_2_text')}{' '}
                                <a rel="noreferrer noopener" target="_blank" href={t('guide.place_bid')}>
                                    {t('super_rare.pokras.steps_step_1_details')}
                                </a>
                            </div>
                        </div>
                    </div>
                    <div className="jackpot-steps__card-wrapper">
                        <div className="jackpot-steps__card">
                            <img alt="jackpot-steps" className="jackpot-steps__image" src="/img/spencerx/step-4.svg" />
                            <div className="jackpot-steps__tag">{t('super_rare.pokras.steps_step_3')}</div>
                            <div className="jackpot-steps__title">{t('super_rare.pokras.steps_step_3_title')}</div>
                            <div className="jackpot-steps__desc"> {t('super_rare.pokras.steps_step_3_text')}</div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default PokrasSteps;
