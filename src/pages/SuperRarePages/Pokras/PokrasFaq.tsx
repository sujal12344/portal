import React, { createRef, FC } from 'react';
import { useTranslation } from 'react-i18next';

import { TELEGRAM_LINK, TWITTER_LINK } from '$shared/constants';

import useOnEnter from '$/hooks/useOnEnter';

interface IProps {
    source: string;
    quoteName: string;
    quoteText: string;
    dividerSource: string;
    quoteTitle: string;
    quoteContent: string;
}

const PokrasFaq: FC<IProps> = (props) => {
    const containerRef = createRef<HTMLDivElement>();
    const isVisible = useOnEnter(containerRef, 0.2);
    const { t } = useTranslation();

    return (
        <div className={`jackpot-faq content-wrapper ${isVisible ? 'entered' : ''}`}>
            <blockquote className="jackpot-faq__blockquote blockquote">
                <div className="blockquote__title">{props.quoteTitle}</div>
                <div className="blockquote__text">{props.quoteContent}</div>
                <div className="blockquote__author">
                    <div className="blockquote__avatar" />
                    <div className="blockquote__info">
                        <strong>{props.quoteName}</strong>
                        <p>{props.quoteText}</p>
                    </div>
                </div>
            </blockquote>
            <div ref={containerRef} className="jackpot-faq__content container">
                <div className="jackpot-faq__chapter">FAQ</div>
                <img alt="faq" className="jackpot-faq__image" src={props.source} />
            </div>
            <div className="container">
                <div className="jackpot-faq__content-left">
                    <div className="jackpot-faq__title">{t('super_rare.pokras.faq_1_title')}</div>
                    <div className="jackpot-faq__desc">{t('super_rare.pokras.faq_1_text')}</div>

                    <div className="jackpot-faq__title">{t('super_rare.pokras.faq_2_title')}</div>
                    <div className="jackpot-faq__desc">{t('super_rare.pokras.faq_2_text')}</div>

                    <div className="jackpot-faq__title">{t('super_rare.pokras.faq_3_title')}</div>
                    <div className="jackpot-faq__desc">{t('super_rare.pokras.faq_3_text')}</div>

                    <div className="jackpot-faq__title">{t('super_rare.pokras.faq_4_title')}</div>
                    <div className="jackpot-faq__desc">{t('super_rare.pokras.faq_4_text')}</div>

                    <div className="jackpot-faq__title">{t('super_rare.pokras.faq_5_title')}</div>
                    <div className="jackpot-faq__desc">{t('super_rare.pokras.faq_5_text')}</div>
                </div>
            </div>

            <div className="jackpot-faq__content-center container">
                <div className="jackpot-faq__chapter">{t('super_rare.pokras.join_society')}</div>
                <img className="jackpot-intro__background-divider" alt="divider" src={props.dividerSource} />
                <div className="jackpot-faq__chapter-social">
                    <a
                        className="social-link"
                        target="_blank"
                        rel="noreferrer noopener"
                        href="https://www.instagram.com/wavesducksofficial/"
                    >
                        <img alt="social-icon" src="/img/spencerx/ig-logo.svg" />
                        <span>instagram</span>
                    </a>
                    <a className="social-link" target="_blank" rel="noreferrer noopener" href={TWITTER_LINK}>
                        <img alt="social-icon" src="/img/spencerx/twitter-logo.svg" />
                        <span>twitter</span>
                    </a>
                    <a className="social-link" target="_blank" rel="noreferrer noopener" href={TELEGRAM_LINK}>
                        <img alt="social-icon" src="/img/spencerx/telegram-logo.svg" />
                        <span>telegram</span>
                    </a>
                </div>

                <div className="jackpot-faq__disclaimer jackpot-faq__disclaimer-title">{/* disclaimer */}</div>
                {/* <div className='jackpot-faq__disclaimer jackpot-faq__disclaimer-desc'> */}
                {/*    All exchanges, wallets and DEXes listed on this page are not official endorsements, and are provided for informational purposes only. */}
                {/* </div> */}
            </div>

            <div className="jackpot-footer container">
                <div className="jackpot-footer__items">
                    <div className="jackpot-footer__items-item">© 2021. Waves Ducks</div>
                    <a href="/docs/terms_of_use.pdf" target="_blank" className="jackpot-footer__items-item">
                        Terms of use
                    </a>
                    <a href="/docs/privacy_policy.pdf" target="_blank" className="jackpot-footer__items-item">
                        Privacy Policy
                    </a>
                </div>
            </div>
        </div>
    );
};

export default PokrasFaq;
