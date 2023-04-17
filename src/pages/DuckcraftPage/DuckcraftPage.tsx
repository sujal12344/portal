import React, { FC } from 'react';
import './DuckcraftPage.scss';
import { Trans } from 'react-i18next';

const DuckcraftPage: FC = () => (
    <div className="duckcraft">
        <div className="duckcraft__cover">
            <img className="duckcraft__cover__promo mt-5" src="/duckcraft/promo.png" alt="promo" />
            <img className="duckcraft__cover__logo mt-5 mb-5" src="/duckcraft/logo.png" alt="logo" />
        </div>

        <div className="container">
            <div className="row">
                <div className="col-md-3 mt-3">
                    <div className="duckcraft__card">
                        <Trans i18nKey="duckcraft.steps.one" />
                    </div>
                </div>
                <div className="col-md-3 mt-3">
                    <div className="duckcraft__card">
                        <Trans i18nKey="duckcraft.steps.tow" />
                    </div>
                </div>
                <div className="col-md-3 mt-3">
                    <div className="duckcraft__card">
                        <Trans i18nKey="duckcraft.steps.three" />
                    </div>
                </div>
                <div className="col-md-3 mt-3">
                    <div className="duckcraft__card">
                        <Trans i18nKey="duckcraft.steps.four" />
                    </div>
                </div>
                <div className="col-12 duckcraft__server mt-3 p-3">
                    <div className="duckcraft__server__title">
                        <Trans i18nKey="duckcraft.server_address" />
                    </div>
                    <div className="duckcraft__server__ip">188.165.247.21:2095</div>
                </div>
                <div className="col-12 text-center pt-4 pb-4 duckcraft__guide">
                    <a href="#">
                        <Trans i18nKey="duckcraft.full_guide" />
                    </a>
                </div>
            </div>
        </div>

        <div className="duckcraft__rule pt-3 pb-3">
            <Trans i18nKey="duckcraft.rule" />
        </div>
    </div>
);

export default DuckcraftPage;
