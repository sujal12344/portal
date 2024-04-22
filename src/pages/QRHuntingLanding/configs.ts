import { QR_HUNT_EVENT } from '$shared/enums';

import { ROUTES } from '$/constants';
import { consensusService, nftNycService, permissionlessService } from '$/services/api/qr-hunts';

const CONFIG = {
    [QR_HUNT_EVENT.PERMISSIONLESS]: {
        eventType: QR_HUNT_EVENT.PERMISSIONLESS,
        mainPage: ROUTES.PERMISSIONLESS,
        maxQrAmount: 500,
        start: new Date('2022-05-17T08:00:00.000-05:00'),
        end: new Date('2022-05-19T20:00:00.000-05:00'),
        service: permissionlessService,
    },
    [QR_HUNT_EVENT.CONSENSUS]: {
        eventType: QR_HUNT_EVENT.CONSENSUS,
        mainPage: ROUTES.CONSENSUS,
        maxQrAmount: 700,
        start: new Date('2022-06-09T08:00:00.000-05:00'),
        end: new Date('2022-06-12T20:00:00.000-05:00'),
        service: consensusService,
    },
    [QR_HUNT_EVENT.NFT_NYC]: {
        eventType: QR_HUNT_EVENT.NFT_NYC,
        mainPage: ROUTES.NFT_NYC,
        maxQrAmount: 700,
        start: new Date('2022-06-20T08:00:00.000-05:00'),
        end: new Date('2022-06-24T20:00:00.000-05:00'),
        service: nftNycService,
    },
};

export default CONFIG;
