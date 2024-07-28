import { model, Schema } from 'mongoose';
import type { IUser, ISocialNetwork } from '../../config/types';

const socialNetworkSchema = new Schema<ISocialNetwork>(
    {
        type: { type: String, required: true },
        userId: { type: String, required: true },
        userName: { type: String, required: true },
        accessToken: { type: String },
    },
    { _id: false },
);

const userSchema = new Schema<IUser>(
    {
        address: { type: String, required: true, index: true, unique: true },
        deviceIds: [{ type: String, index: true, sparse: true, default: [] }],
        activatedSkills: [{ type: String, default: [] }],
        level: { type: Number, default: 0 },
        resetTimes: { type: Number, default: 0 },
        livenessVerification: {
            lastVerifiedAt: { type: Schema.Types.Date },
            gesture: { type: Schema.Types.String },
            screenshot: { type: Schema.Types.String },
        },
        gestureToVerify: {
            createdAt: { type: Schema.Types.Date },
            gesture: { type: Schema.Types.String },
        },
        socials: { type: [socialNetworkSchema], default: [] },
        quantityOfEggs: { type: Number, default: 250, required: false },
    },
    { timestamps: true },
);

const UserModel = model<IUser>('HuntUser', userSchema, 'hunt-users');

export default UserModel;
