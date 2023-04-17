import { Model } from 'mongoose';

import { QR_HUNT_WIN_TYPE } from '$shared/enums';

export type QrHuntParticipant = {
    userAddress?: string;
    phoneNumber?: string;
    isVerified?: boolean;
    needProcessing?: boolean;
    permissionlessPrize?: QR_HUNT_WIN_TYPE;
    consensusPrize?: QR_HUNT_WIN_TYPE;
    nftNycPrize?: QR_HUNT_WIN_TYPE;
    permissionlessPrizeTx?: string;
    consensusPrizeTx?: string;
    nftNycPrizeTx?: string;
};

export type QrHuntParticipantModel = Model<QrHuntParticipant>;
