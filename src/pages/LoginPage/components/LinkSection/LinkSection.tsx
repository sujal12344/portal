import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import keeperImg from '../../static/keeper.svg';
import telegramImg from '../../static/telegram.svg';
import keepermobileImg from '../../static/keepermobile.svg';
import metaMaskImg from '../../static/metamask.svg';
import mobileKeeperNotInstalledImg from '../../static/mobilekeepernotinstalled.svg';
import notInstalledKeeperImg from '../../static/notinstalledkeeper.svg';
import TextBox from '../TextBox/TextBox';
import './LinkSection.scss';

type Props = {
    path: string;
    returnUrl?: string | null;
    mobileKeeper: boolean;
    wavesKeeper: object;
    doLogin: () => void;
    startKeeperLogin: (e) => void;
    startMMLogin: (e) => void;
    startTelegramLogin: (e) => void;
    startMobileKeeperLogin: (e) => void;
};

const LinkSection = ({
    path,
    returnUrl,
    mobileKeeper,
    wavesKeeper,
    doLogin,
    startKeeperLogin,
    startMMLogin,
    startTelegramLogin,
    startMobileKeeperLogin,
}: Props): JSX.Element => {
    const LOGIN_ROUTE = '/login';
    const [isExpand, setExpand] = useState(false);
    const handleClick = () => setExpand(!isExpand);
    const { t } = useTranslation();
    const WAVES_SVG = '/img/svgIcons/waves.svg';
    const TEXT = 'login.when_register';
    return (
        <section>
            <button type="button" onClick={handleClick} className="expand-button">
                {isExpand ? (
                    <span className="material-symbols-outlined clicked-icon">expand_more</span>
                ) : (
                    <span className="material-symbols-outlined clicked-icon">expand_less</span>
                )}
                <Trans i18nKey="login.more_options" />
            </button>
            {isExpand ? (
                <div className="links-section">
                    <div className="option-icons-exp">
                        {path !== LOGIN_ROUTE ? (
                            <a
                                href={LOGIN_ROUTE}
                                className="login-page__authorization_method login-page__authorization_method_first_line"
                            >
                                <span className="material-symbols-outlined" title={t('login.wx_email_name')}>
                                    outbox_alt
                                </span>
                            </a>
                        ) : (
                            <div />
                        )}
                        {path === LOGIN_ROUTE && (
                            <a
                                href={`${LOGIN_ROUTE}/seed${returnUrl ? `?returnUrl=${returnUrl}` : ''}`}
                                onClick={doLogin}
                            >
                                <span className="material-symbols-outlined" title={t('login.wx_seed_name')}>
                                    login
                                </span>
                            </a>
                        )}

                        <a
                            id="keeper_link"
                            href="#"
                            className="login-page__authorization_method"
                            onClick={startKeeperLogin}
                        >
                            <img className="img-icon-svg" src={keeperImg} alt="keeper_link" title="keeper link" />
                        </a>

                        <a id="metamask-a" href="#" onClick={startMMLogin}>
                            <img
                                className="img-icon-svg"
                                src={metaMaskImg}
                                alt="Use_Metamask"
                                title={t('login.MM_link')}
                            />
                        </a>

                        <a
                            id="telegram_link"
                            href="#"
                            className="login-page__authorization_method"
                            onClick={startTelegramLogin}
                        >
                            <img className="img-icon-svg" src={telegramImg} alt="telegram_link" title="telegram link" />
                        </a>

                        <div id="mobile-keeper">
                            {mobileKeeper ? (
                                <a
                                    href="#"
                                    className="login-page__authorization_method"
                                    onClick={startMobileKeeperLogin}
                                    title={t('login.mobile_keeper_link')}
                                >
                                    <img
                                        id="mobile-keeper-img"
                                        className="img-icon-svg"
                                        src={keepermobileImg}
                                        alt="keeper mobile"
                                    />
                                </a>
                            ) : (
                                <a href="https://keeper-wallet.app/">
                                    <img
                                        className="img-icon-svg"
                                        src={mobileKeeperNotInstalledImg}
                                        alt="keeper_link"
                                        title="https://keeper-wallet.app/"
                                    />
                                </a>
                            )}
                        </div>
                    </div>
                    <div className="text-box-comp">
                        <TextBox img={WAVES_SVG} text={TEXT} />
                    </div>
                </div>
            ) : (
                <div />
            )}
        </section>
    );
};

export default LinkSection;
