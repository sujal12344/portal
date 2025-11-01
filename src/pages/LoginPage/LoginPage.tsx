import { ComponentType, useCallback, useEffect, useState } from 'react';
import { isMobile } from 'react-device-detect';
import { useTranslation, withTranslation } from 'react-i18next';
import { connect } from 'react-redux';
import { generatePath, Navigate } from 'react-router-dom';
import { bindActionCreators } from 'redux';

import { getReferrerAddressAndStore } from '$/browser/localStorage';
import {
    startAuraLogin,
    startKeeperLogin,
    startMMLogin,
    startMobileKeeperLogin,
    startWxEmailLogin,
    startWxWebLogin,
} from '$/store/actions/actions';
import TextBox from './components/TextBox/TextBox';
import auraImg from './static/aura.svg';
import keeperImg from './static/keeper.svg';
import keepermobileImg from './static/keepermobile.svg';
import metaMaskImg from './static/metamask.svg';
import mobileKeeperNotInstalledImg from './static/mobilekeepernotinstalled.svg';
import notInstalledKeeperImg from './static/notinstalledkeeper.svg';

import { ROUTES } from '$/constants';
import './LoginPage.scss';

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
    const [redirectUrl, setRedirectUrl] = useState<string | null>(null);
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

    const startAuraLogin = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        actions.startAuraLogin();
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

    const TEXT = 'when_register';
    const LOGIN_ROUTE = '/login';
    const wavesKeeper = window.WavesKeeper;
    const mobileKeeper = isMobile;
    const { t } = useTranslation(['LoginPage', 'translations'], { nsMode: 'fallback' });

    useEffect(() => {
        if (auth && auth.address) {
            getReferrerAddressAndStore(auth.type, auth.publicKey);
            setRedirectUrl(returnUrl ? decodeURIComponent(returnUrl) : null);
            setRedirectToPortfolio(true);
            return;
        }
        if (window.location.pathname === '/login/seed') {
            doLogin();
        }
    }, [auth, doLogin, returnUrl]);

    if (redirectToPortfolio) {
        if (redirectUrl) {
            return <Navigate to={redirectUrl} replace />;
        }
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
                                    title={t('mobile_keeper_link')}
                                />
                                <p> {t('mobile_keeper_link')}</p>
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
                            title={t('keeper_link')}
                        />
                        <p> {t('keeper_link')}</p>
                    </button>
                    <button className="meta-mask" onClick={startMMLogin}>
                        <img className="img-icon-svg" src={metaMaskImg} alt="Use_Metamask" title={t('MM_link')} />
                        {t('MM_link')}
                    </button>
                    <button className="aura" onClick={startAuraLogin}>
                        <img className="img-icon-svg" src={auraImg} alt="Use_Aura" title={t('aura_link')} />
                        {t('aura_link')}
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
            startAuraLogin,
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
