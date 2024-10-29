import { Schema } from 'mongoose';

import { cacheMongoose } from '../index';
import type { QrHuntParticipant, QrHuntParticipantModel } from './types';

const { Types } = Schema;

const QrHuntParticipantSchema = new Schema<QrHuntParticipant, QrHuntParticipantModel>({
    userAddress: { type: Types.String, index: true, unique: true, required: false },
    phoneNumber: { type: Types.String, index: true, unique: true, required: false, trim: true, sparse: true },
    needProcessing: Types.Boolean,
    isVerified: Types.Boolean,
    permissionlessPrize: Types.String,
    permissionlessPrizeTx: Types.String,
    consensusPrize: Types.String,
    consensusPrizeTx: Types.String,
    nftNycPrize: Types.String,
    nftNycPrizeTx: Types.String,
});

const qrHuntParticipantModel = cacheMongoose.model<QrHuntParticipant, QrHuntParticipantModel>(
    'QrHuntParticipant',
    QrHuntParticipantSchema,
    'qr-hunt-participants',
);

export default qrHuntParticipantModel;
