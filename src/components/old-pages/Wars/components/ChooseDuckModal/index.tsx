/* eslint-disable */
import React, { FC, useEffect, useRef, useState } from 'react';
import { Trans } from 'react-i18next';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

import { shuffle } from '$shared/utils';
import type { IDuckType } from '$shared/types';

import type { RootState } from '$/store';
import { UPDATE_DUCK } from '$/store/actions/wars.actions';
import CaptchaService from '$/services/Wars/CaptchaService';
import GameApiService from '$/services/Wars/GameApiService';
import Preloader from '$/components/common/Preloader';

import DuckList from './DuckList';
import classes from './ChooseDuckModal.module.sass';

enum ChooseDuckTab {
    All,
    Available,
    My,
}

interface ChooseDuckModalProps {
    open: boolean;
    onClose: (result: null | IDuckType) => void;
}
const stopPropagation = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
};

const ChooseDuckModal: FC<ChooseDuckModalProps> = ({ open, onClose }) => {
    const dispatch = useDispatch();
    const auth = useSelector<RootState>((state) => state.auth, shallowEqual) as any;
    const [ducks, setDucks] = useState<IDuckType[] | null>(null);
    const [activeTab, setActiveTab] = useState<ChooseDuckTab>(ChooseDuckTab.All);
    const tabs = [ChooseDuckTab.All, ChooseDuckTab.Available, ChooseDuckTab.My];
    const fetchDucks = () => {
        GameApiService.fetchAvailableDucks(CaptchaService.getVerification() as any).then((ducksData) => {
            setDucks(shuffle(ducksData));
        });
    };
    const debounceFetchDucks = useRef(debounce(fetchDucks, 3000)).current;

    const close = (result: null | IDuckType) => {
        onClose(result);
        setDucks(null);
    };

    useEffect(() => {
        if (!open || ducks) return;
        fetchDucks();
    }, [open, ducks]);

    const filterTabs = (tab: ChooseDuckTab) =>
        !ducks
            ? []
            : tab === ChooseDuckTab.All
            ? ducks
            : tab === ChooseDuckTab.Available
            ? ducks.filter(({ owner }) => owner !== auth.address)
            : ducks.filter(({ owner }) => owner === auth.address);

    const filteredDucks = filterTabs(activeTab);

    const onDuckSelect = (duck: IDuckType) => {
        dispatch({ type: UPDATE_DUCK, payload: duck });
        close(duck);
    };

    if (!open) return null;

    return (
        <div className={`${classes.root} ${open ? classes.open : ''}`} onClick={() => close(null)}>
            <div className={classes.modal} onClick={stopPropagation}>
                <button className={classes.modal__close} onClick={() => close(null)}>
                    close
                </button>
                <div className={classes.modal__head} />
                <h3 className={classes.modal__title}>
                    <Trans i18nKey="fight.choose_duck_fighter" />
                    <button onClick={debounceFetchDucks} className={`btn btn-primary btn-lg ${classes.modal__action}`}>
                        <i className="fa fa-sync" />
                    </button>
                </h3>
                <div className={classes.modal__text}>
                    <Trans i18nKey="fight.choose_duck_fighter_text" />
                </div>
                <div className={`tabs ${classes.modal__content}`}>
                    <div className={`tabs__tabs ${classes.modal__tabs}`}>
                        {tabs.map((tab) => (
                            <div
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`tabs__tab ${activeTab === tab ? 'tabs__tab_active' : ''}`}
                            >
                                <Trans i18nKey={`fight.choose_duck_tab_${ChooseDuckTab[tab]}`} />
                                <span>&nbsp;({filterTabs(tab).length})</span>
                            </div>
                        ))}
                    </div>
                    <div className={`tabs__contents ${classes.contents}`}>
                        {ducks === null ? (
                            <Preloader
                                topText=""
                                isFullSize={false}
                                subText="rebirth.loading"
                                textClass="mt-4"
                                svgClass="mt-5"
                            />
                        ) : (
                            <DuckList ducks={filteredDucks} onDuckSelect={onDuckSelect} fetchDucks={fetchDucks}>
                                <div className={classes.empty}>
                                    <h2>
                                        <Trans i18nKey="fight.no_ducks" />
                                    </h2>
                                    <Link className="btn btn-lg btn-primary" to={`/portfolio/${auth.address}`}>
                                        <Trans i18nKey="rebirth.go_to_my_farm" />
                                    </Link>
                                </div>
                            </DuckList>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChooseDuckModal;

function debounce(f: Function, ms: number) {
    let isCooldown = false;

    return function (...args): void {
        if (isCooldown) return;

        f(...args);

        isCooldown = true;

        setTimeout(() => (isCooldown = false), ms);
    };
}
