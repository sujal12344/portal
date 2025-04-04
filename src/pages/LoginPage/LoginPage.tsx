import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';
import { generatePath, Navigate } from 'react-router-dom';
import { isMobile } from 'react-device-detect';
import { ComponentType, useEffect, useState, useCallback } from 'react';
import { useTranslation, withTranslation } from 'react-i18next';

import { getReferrerAddressAndStore } from '$/browser/localStorage';
import {
    startWxEmailLogin,
    startWxWebLogin,
    startMobileKeeperLogin,
    startKeeperLogin,
    startMMLogin,
    startTelegramLogin,
} from '$/store/actions/actions';
import keeperImg from './static/keeper.svg';
import telegramImg from './static/telegram.svg';
import metaMaskImg from './static/metamask.svg';
import TextBox from './components/TextBox/TextBox';
import keepermobileImg from './static/keepermobile.svg';
import notInstalledKeeperImg from './static/notinstalledkeeper.svg';
import mobileKeeperNotInstalledImg from './static/mobilekeepernotinstalled.svg';

import './LoginPage.scss';
import { ROUTES } from '$/constants';

const WAVES_SVG = '/img/svgIcons/waves.svg';

function LoginPage(props: {
    actions;
    auth: {
        address: string;
        publicKey: string;
        type: string;
    };
}) {
    const { actions, auth } = props;
    const qs = new URLSearchParams(window.location.search);
    const [redirectToPortfolio, setRedirectToPortfolio] = useState(false);
    const returnUrl = qs.get('returnUrl');

    const startWXEmailLogin = () => {
        actions.startWxEmailLogin();
    };

    const startWXWebLogin = useCallback(
        (e: React.MouseEvent<HTMLAnchorElement> | null = null) => {
            if (!isSafariBrowser() && e) {
                e.preventDefault();
            }
            actions.startWxWebLogin();
        },
        [actions],
    );

    const startMobileKeeperLogin = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        actions.startMobileKeeperLogin();
    };

    const startKeeperLogin = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        actions.startKeeperLogin();
    };

    const startMMLogin = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        actions.startMMLogin();
    };

    const startTelegramLogin = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        actions.startTelegramLogin();
    };

    const isSafariBrowser = () => {
        if (
            navigator.userAgent.indexOf('Chrome') !== -1 ||
            navigator.userAgent.indexOf('Firefox ') !== -1 ||
            navigator.userAgent.indexOf('MSIE') !== -1 ||
            navigator.userAgent.indexOf('Opera') !== -1 ||
            navigator.userAgent.indexOf('OPR') !== -1
        ) {
            return false;
        }
        return navigator.userAgent.indexOf('Safari') !== -1;
    };

    const doLogin = useCallback(() => {
        if (!isSafariBrowser()) {
            startWXWebLogin();
        }
    }, [startWXWebLogin]);

    const TEXT = 'login.when_register';
    const LOGIN_ROUTE = '/login';
    const wavesKeeper = window.WavesKeeper;
    const mobileKeeper = isMobile;
    const { t } = useTranslation();

    useEffect(() => {
        if (auth && auth.address) {
            getReferrerAddressAndStore(auth.type, auth.publicKey);
            setRedirectToPortfolio(true);
            return;
        }
        if (window.location.pathname === '/login/seed') {
            doLogin();
        }
    }, [auth, doLogin]);

    if (redirectToPortfolio) {
        return (
            <Navigate
                to={generatePath(ROUTES.NEW_FARM, {
                    address: auth.address,
                    tab: 'all',
                    page: '1',
                })}
                replace
            />
        );
    }

    return (
        <div className="login-wrapper">
            <div
                style={{
                    maxWidth: '32rem',
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: '10px',
                    backgroundColor: 'white',
                    padding: '32px',
                    position: 'relative',
                }}
            >
                <span style={{ top: '5px', right: '10px', position: 'absolute' }}>
                    <a href="/portfolio">X</a>
                </span>
                <div className="wallet-buttons ">
                    <button onClick={startWXEmailLogin}>
                        <img src={WAVES_SVG} alt="waves" />
                        <p>WX Network Email</p>
                    </button>
                    <a href={`${LOGIN_ROUTE}/seed${returnUrl ? `?returnUrl=${returnUrl}` : ''}`} onClick={doLogin}>
                        <img src={WAVES_SVG} alt="waves" />
                        <p>WX Network Seed</p>
                    </a>

                    {isMobile &&
                        (mobileKeeper ? (
                            <button className="m-keeper" onClick={startMobileKeeperLogin}>
                                <img
                                    className="img-icon-svg"
                                    src={keepermobileImg}
                                    alt="Use_Metamask"
                                    title={t('login.mobile_keeper_link')}
                                />
                                <p> {t('login.mobile_keeper_link')}</p>
                            </button>
                        ) : (
                            <a className="m-keeper" href="https://keeper-wallet.app/">
                                <img
                                    className="img-icon-svg"
                                    src={mobileKeeperNotInstalledImg}
                                    alt="keeper_link"
                                    title="https://keeper-wallet.app/"
                                />
                            </a>
                        ))}

                    <button className="keeper" onClick={startKeeperLogin}>
                        <img
                            className="img-icon-svg"
                            src={wavesKeeper ? keeperImg : notInstalledKeeperImg}
                            alt="Use_Metamask"
                            title={t('login.keeper_link')}
                        />
                        <p> {t('login.keeper_link')}</p>
                    </button>
                    <button className="meta-mask" onClick={startMMLogin}>
                        <img className="img-icon-svg" src={metaMaskImg} alt="Use_Metamask" title={t('login.MM_link')} />
                        {t('login.MM_link')}
                    </button>
                    <button className="telegram" onClick={startTelegramLogin}>
                        <img className="img-icon-svg" src={telegramImg} alt="Use_Metamask" title={t('login.MM_link')} />
                        {t('login.telegram_link')}
                    </button>
                </div>
                <div>
                    <div className="text-box-comp">
                        <TextBox img={WAVES_SVG} text={TEXT} />
                    </div>
                </div>
            </div>
        </div>
    );
}

const mapDispatchToProps = (dispatch) => ({
    actions: bindActionCreators(
        {
            startWxEmailLogin,
            startWxWebLogin,
            startMobileKeeperLogin,
            startKeeperLogin,
            startMMLogin,
            startTelegramLogin,
        },
        dispatch,
    ),
});

const mapStateToProps = (state) => ({
    settings: state.settings,
    theme: state.theme,
    auth: state.auth,
});

export default withTranslation('translations')(
    connect(mapStateToProps, mapDispatchToProps)(LoginPage) as ComponentType,
);
