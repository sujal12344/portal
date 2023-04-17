import { model, Schema } from 'mongoose';
import type { IAdmin } from '../../config/types';

const adminSchema = new Schema<IAdmin>({
    address: { type: String, required: true, index: true, unique: true },
});

const UserModel = model<IAdmin>('HuntAdmin', adminSchema, 'hunt-admin');

export default UserModel;
