import { Component, ComponentType } from 'react';
import { isMobile } from 'react-device-detect';
import { withTranslation } from 'react-i18next';
import { connect } from 'react-redux';
import { Redirect } from 'react-router-dom';
import { Card, CardBody, Row } from 'reactstrap';
import { bindActionCreators } from 'redux';

import { getReferrerAddressAndStore } from '$/browser/localStorage';
import ContentWrapper from '$/components/layout/ContentWrapper';
import * as actions from '$/store/actions/actions';

import './LoginPage.scss';
import LinkSection from './components/LinkSection/LinkSection';

interface Props {
    actions;
    auth: {
        address: string;
        publicKey: string;
        type: string;
    };
    match: {
        path: string;
    };
}

interface State {
    notAuthorized: boolean;
    redirectToPortfolio: boolean;
}

class LoginPage extends Component<Props, State> {
    state = {
        notAuthorized: true,
        redirectToPortfolio: false,
    };

    componentDidMount() {
        const qs = new URLSearchParams(window.location.search);
        const returnUrl = qs.get('returnUrl');

        if (this.props.auth && this.props.auth.address) {
            getReferrerAddressAndStore(this.props.auth.type, this.props.auth.publicKey);
            this.setState({
                redirectToPortfolio: true,
            });
            return;
        }
        if (this.props.match.path === '/login/seed') {
            this.doLogin();
        } else {
            this.startWXEmailLogin();
        }

        let intervalPointer;

        setTimeout(() => {
            const iframes = window.document.querySelectorAll('iframe');
            let signerIframe;
            for (let k = 0; k < iframes.length; k++) {
                if (iframes.item(k).src && iframes.item(k).src.indexOf('wx.network/signer') !== -1) {
                    signerIframe = iframes.item(k);
                }
            }

            intervalPointer = setInterval(() => {
                if (
                    (!signerIframe || (signerIframe && signerIframe.style && signerIframe.style.display === 'none')) &&
                    this.state.notAuthorized
                ) {
                    clearInterval(intervalPointer);
                    window.location.href = returnUrl ?? '/';
                }
            }, 50);
        }, 3000);
    }

    startWXEmailLogin = () => {
        this.props.actions.startWxEmailLogin();
    };

    startWXWebLogin = (e = null) => {
        if (!this.isSafariBrowser() && e) {
            // @ts-expect-error auto-switched from ts-ignore
            e.preventDefault();
        }
        this.props.actions.startWxWebLogin();
    };

    startMobileKeeperLogin = (e) => {
        e.preventDefault();
        this.props.actions.startMobileKeeperLogin();
    };

    startKeeperLogin = (e) => {
        e.preventDefault();
        this.props.actions.startKeeperLogin();
    };

    startMMLogin = (e) => {
        e.preventDefault();
        this.props.actions.startMMLogin();
    };

    // eslint-disable-next-line react/no-unused-class-component-methods
    isIOS = () =>
        ['iPad Simulator', 'iPhone Simulator', 'iPod Simulator', 'iPad', 'iPhone', 'iPod'].includes(
            navigator.platform,
        ) ||
        // iPad on iOS 13 detection
        (navigator.userAgent.includes('Mac') && 'ontouchend' in document);

    isSafariBrowser() {
        if (
            navigator.userAgent.indexOf('Chrome') !== -1 ||
            navigator.userAgent.indexOf('Firefox') !== -1 ||
            navigator.userAgent.indexOf('MSIE') !== -1 ||
            navigator.userAgent.indexOf('Opera') !== -1 ||
            navigator.userAgent.indexOf('OPR') !== -1
        ) {
            return false;
        }
        return navigator.userAgent.indexOf('Safari') !== -1;
    }

    doLogin = () => {
        if (!this.isSafariBrowser()) {
            this.startWXWebLogin();
        }
    };

    render() {
        const qs = new URLSearchParams(window.location.search);
        const returnUrl = qs.get('returnUrl');
        const wavesKeeper = window.WavesKeeper;
        const mobileKeeper = isMobile;
        return (
            <ContentWrapper
                style={{
                    position: 'fixed',
                    zIndex: 99999999999,
                    bottom: '0px',
                    background: 'transparent',
                    border: 0,
                    padding: 0,
                    margin: 0,
                    paddingRight: '0 !important',
                }}
            >
                {this.props.match.path === '/login/seed' && this.isSafariBrowser() && (
                    <button
                        type="button"
                        className="btn btn-primary login-seed-btn"
                        onClick={() => this.startWXWebLogin()}
                    >
                        Log in with Seed
                    </button>
                )}
                {this.state.redirectToPortfolio && (
                    <Redirect to={returnUrl || `/portfolio/${this.props.auth.address}`} />
                )}

                <div className="container">
                    <Row className="justify-content-md-center align-self-center">
                        <div className="col col-xl-2" />
                        <Card className="card-default col-12 col-xl-auto login-card">
                            <CardBody>
                                <LinkSection
                                    path={this.props.match.path}
                                    returnUrl={returnUrl}
                                    mobileKeeper={mobileKeeper}
                                    wavesKeeper={wavesKeeper}
                                    doLogin={this.doLogin}
                                    startKeeperLogin={this.startKeeperLogin}
                                    startMMLogin={this.startMMLogin}
                                    startMobileKeeperLogin={this.startMobileKeeperLogin}
                                />
                            </CardBody>
                        </Card>
                        <div className="col col-xl-2" />
                    </Row>
                </div>
            </ContentWrapper>
        );
    }
}

const mapStateToProps = (state) => ({
    settings: state.settings,
    theme: state.theme,
    auth: state.auth,
});
const mapDispatchToProps = (dispatch) => ({
    // @ts-expect-error auto-switched from ts-ignore
    actions: bindActionCreators(actions, dispatch),
});

export default withTranslation('translations')(
    connect(mapStateToProps, mapDispatchToProps)(LoginPage) as ComponentType,
);
