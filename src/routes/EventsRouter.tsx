import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';

import { QR_HUNT_EVENT } from '$shared/enums';

import PageLoader from '$/components/common/PageLoader';
import ROUTES from '$/constants/routes';
import CONFIG from '$/pages/QRHuntingLanding/configs';
import { QrHuntContextProvider } from '$/pages/QRHuntingLanding/QrHuntContext';

const DuckHuntLanding = lazy(async () => import('../pages/DuckHuntLanding'));
const MainPage = lazy(async () => import('../pages/QRHuntingLanding/MainPage'));
const CodeRedeemPage = lazy(async () => import('../pages/QRHuntingLanding/CodeRedeemPage'));

const EventsRouter = (): JSX.Element => (
    <Suspense fallback={<PageLoader />}>
        <Routes>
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
            <Route path={ROUTES.NFT_NYC} element={<DuckHuntLanding />} />
            <Route path={ROUTES.METAVERSE_DAY} element={<DuckHuntLanding />} />
        </Routes>
    </Suspense>
);

export default EventsRouter;
