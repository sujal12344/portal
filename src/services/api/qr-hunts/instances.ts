import { QR_HUNT_EVENT } from '$shared/enums';

import QrHuntService from './QrHuntService';

export const permissionlessService = new QrHuntService(QR_HUNT_EVENT.PERMISSIONLESS);
export const consensusService = new QrHuntService(QR_HUNT_EVENT.CONSENSUS);
export const nftNycService = new QrHuntService(QR_HUNT_EVENT.NFT_NYC);
