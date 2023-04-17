import React, { lazy, Suspense } from 'react';
import { Route, Switch } from 'react-router-dom';

import { QR_HUNT_EVENT } from '$shared/enums';

import ROUTES from '$/constants/routes';
import PageLoader from '$/components/common/PageLoader';
import { QrHuntContextProvider } from '$/pages/QRHuntingLanding/QrHuntContext';
import CONFIG from '$/pages/QRHuntingLanding/configs';

const DuckHuntLanding = lazy(() => import('../pages/DuckHuntLanding'));
const MainPage = lazy(() => import('../pages/QRHuntingLanding/MainPage'));
const CodeRedeemPage = lazy(() => import('../pages/QRHuntingLanding/CodeRedeemPage'));

const EventsRouter = (): JSX.Element => (
    <Suspense fallback={<PageLoader />}>
        <Switch>
            <Route path={ROUTES.PERMISSIONLESS_PROMO}>
                <QrHuntContextProvider value={CONFIG[QR_HUNT_EVENT.PERMISSIONLESS]}>
                    <CodeRedeemPage />
                </QrHuntContextProvider>
            </Route>
            <Route path={ROUTES.PERMISSIONLESS}>
                <QrHuntContextProvider value={CONFIG[QR_HUNT_EVENT.PERMISSIONLESS]}>
                    <MainPage />
                </QrHuntContextProvider>
            </Route>
            <Route path={ROUTES.CONSENSUS_PROMO}>
                <QrHuntContextProvider value={CONFIG[QR_HUNT_EVENT.CONSENSUS]}>
                    <CodeRedeemPage />
                </QrHuntContextProvider>
            </Route>
            <Route path={ROUTES.CONSENSUS}>
                <QrHuntContextProvider value={CONFIG[QR_HUNT_EVENT.CONSENSUS]}>
                    <MainPage />
                </QrHuntContextProvider>
            </Route>
            <Route path={ROUTES.NFT_NYC_PROMO}>
                <QrHuntContextProvider value={CONFIG[QR_HUNT_EVENT.NFT_NYC]}>
                    <CodeRedeemPage />
                </QrHuntContextProvider>
            </Route>
            <Route path={ROUTES.NFT_NYC} component={DuckHuntLanding} />
            <Route path={ROUTES.METAVERSE_DAY} component={DuckHuntLanding} />
        </Switch>
    </Suspense>
);

export default EventsRouter;
