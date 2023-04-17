import React, { useEffect, useState, MouseEvent, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import { COMMUNITY_LINK, TELEGRAM_LINK, TWITTER_LINK } from '$shared/constants/socials';

import { AVAILABLE_LANGUAGES } from '$/constants';

const Header = (): JSX.Element => {
    const [t, i18n] = useTranslation();
    const [isHeaderOpen, setHeaderOpen] = useState(false);

    useEffect(() => {
        const lng = localStorage.getItem('ducks_language') || AVAILABLE_LANGUAGES.en.tag;
        if (AVAILABLE_LANGUAGES[lng]) {
            i18n.changeLanguage(lng);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const changeLanguage = useCallback(
        ({ currentTarget }: MouseEvent<HTMLButtonElement>) => {
            const language = currentTarget.id;
            i18n.changeLanguage(language);
            localStorage.setItem('ducks_language', language);
        },
        [i18n],
    );

    const toggleHeaderMenu = useCallback(() => {
        setHeaderOpen((val) => !val);
    }, []);

    return (
        <div className={cn('landing-page__header header', { 'header--menu-open': isHeaderOpen })}>
            <div className="header__logo">
                <img className="header__logo-img" src="./img/landingMain/logo.svg" alt="logo" />
            </div>
            <div className="header__lang">
                <div className="header__lang-item">
                    <button type="button" id={AVAILABLE_LANGUAGES.en.tag} onClick={changeLanguage}>
                        En
                    </button>
                </div>
                <div className="header__lang-item">
                    <button type="button" id={AVAILABLE_LANGUAGES.ru.tag} onClick={changeLanguage}>
                        Ру
                    </button>
                </div>
                <div className="header__lang-item">
                    <button type="button" id={AVAILABLE_LANGUAGES.es.tag} onClick={changeLanguage}>
                        Es
                    </button>
                </div>
            </div>
            <div className="header__menu">
                <div className="header__lang-mobile">
                    <div className="header__lang-mobile-item">
                        <button type="button" id={AVAILABLE_LANGUAGES.en.tag} onClick={changeLanguage}>
                            English
                        </button>
                    </div>
                    <div className="header__lang-mobile-item">
                        <button type="button" id={AVAILABLE_LANGUAGES.ru.tag} onClick={changeLanguage}>
                            Русский
                        </button>
                    </div>
                    <div className="header__lang-mobile-item">
                        <button type="button" id={AVAILABLE_LANGUAGES.es.tag} onClick={changeLanguage}>
                            Español
                        </button>
                    </div>
                </div>
                <div className="header__social">
                    <div className="header__social-item">
                        <a href={TELEGRAM_LINK} target="_blank" rel="noreferrer noopener nofollow">
                            {t('landing_main.socials.tel_chat.title')}
                        </a>
                    </div>
                    <div className="header__social-item">
                        <a href={COMMUNITY_LINK} target="_blank" rel="noreferrer noopener nofollow">
                            {t('landing_main.socials.tel_channel.title')}
                        </a>
                    </div>
                    <div className="header__social-item">
                        <a
                            href="https://medium.com/wavesprotocol/wavesducks/home"
                            target="_blank"
                            rel="noreferrer noopener nofollow"
                        >
                            {t('landing_main.socials.medium.title')}
                        </a>
                    </div>
                    <div className="header__social-item">
                        <a href={TWITTER_LINK} target="_blank" rel="noreferrer noopener nofollow">
                            {t('landing_main.socials.twitter.title')}
                        </a>
                    </div>
                </div>
            </div>
            <div
                role="button"
                className="header__burger"
                tabIndex={-1}
                onClick={toggleHeaderMenu}
                onKeyPress={toggleHeaderMenu}
            >
                <div className="header__burger-line header__burger-line--top" />
                <div className="header__burger-line header__burger-line--mid" />
                <div className="header__burger-line header__burger-line--bot" />
            </div>
        </div>
    );
};

export default Header;
