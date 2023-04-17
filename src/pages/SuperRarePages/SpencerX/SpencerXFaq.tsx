import React, { createRef, FC } from 'react';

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

const SpencerXFaq: FC<IProps> = (props) => {
    const containerRef = createRef<HTMLDivElement>();
    const isVisible = useOnEnter(containerRef, 0.2);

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
                    <div className="jackpot-faq__title">1. What is an NFT?</div>
                    <div className="jackpot-faq__desc">An NFT is a unique digital asset stored on the blockchain</div>

                    <div className="jackpot-faq__title">2. But what does that mean?</div>
                    <div className="jackpot-faq__desc">
                        Well, it means that a digital file - whether that’s a song, piece of artwork, a trading card or
                        anything else - can be kept on the blockchain as a one-of-a-kind collectable item. NFTs can’t be
                        faked, copied or deleted
                    </div>

                    <div className="jackpot-faq__title">3. What is Waves Duck?</div>
                    <div className="jackpot-faq__desc">
                        Waves Ducks is a play-to-earn game featuring collectable NFTs. Ducks are unique tokens (NFTs)
                        with digital images of celebrities and memes. Each duck has its own genotype, which determines
                        its rarity. The higher the rarity, the more valuable the duck is and the more EGGs it will
                        produce
                    </div>

                    <div className="jackpot-faq__title">4. What are $EGG Tokens?</div>
                    <div className="jackpot-faq__desc">
                        $EGG Tokens are in-game currencies which could be converted into any other cryptocurrency or
                        cash, details here
                    </div>

                    <div className="jackpot-faq__title">5. What is Waves?</div>
                    <div className="jackpot-faq__desc">
                        Waves is a community-based stack of decentralized open-source technologies to build scalable,
                        user-friendly apps
                    </div>
                </div>
            </div>

            <div className="jackpot-faq__content-center container">
                <div className="jackpot-faq__chapter">join our community here</div>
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

export default SpencerXFaq;
