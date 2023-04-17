import React, { FC, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import useOnEnter from '$/hooks/useOnEnter';

interface IProps {
    question: string;
}

const MaikelSteps: FC<IProps> = (props) => {
    const containerRef = useRef<HTMLDivElement>(null);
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
                            <img alt="jackpot-steps" className="jackpot-steps__image" src="/img/spencerx/step-1.svg" />
                            <div className="jackpot-steps__tag">{t('super_rare.maikel.step_1')}</div>
                            <div className="jackpot-steps__title">{t('super_rare.maikel.create_account')}</div>
                            <div className="jackpot-steps__desc">
                                {t('super_rare.maikel.game')}
                                <a rel="noreferrer noopener" target="_blank" href={t('guide.login_to_game')}>
                                    {t('guide.details')}
                                </a>
                            </div>
                        </div>
                    </div>
                    <div className="jackpot-steps__card-wrapper">
                        <div className="jackpot-steps__card">
                            <img
                                alt="imajackpot-stepsge"
                                className="jackpot-steps__image"
                                src="/img/spencerx/step-3.svg"
                            />
                            <div className="jackpot-steps__tag">{t('super_rare.maikel.step_2')}</div>
                            <div className="jackpot-steps__title">{t('super_rare.maikel.bid')}</div>
                            <div className="jackpot-steps__desc">
                                {t('super_rare.maikel.tokens')}
                                <a rel="noreferrer noopener" target="_blank" href={t('guide.place_bid')}>
                                    {t('super_rare.maikel.details')}
                                </a>
                            </div>
                        </div>
                    </div>
                    <div className="jackpot-steps__card-wrapper">
                        <div className="jackpot-steps__card">
                            <img alt="jackpot-steps" className="jackpot-steps__image" src="/img/spencerx/step-4.svg" />
                            <div className="jackpot-steps__tag">{t('super_rare.maikel.step_3')}</div>
                            <div className="jackpot-steps__title">{t('super_rare.maikel.claim_nft')}</div>
                            <div className="jackpot-steps__desc">
                                {t('super_rare.maikel.wallet', { name: 'Maikel' })}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default MaikelSteps;
