import KnownReferrersModel, { KnownReferrers } from '../models/mongo/known-referrer';
import { HUNT_SERVICE_URL } from '../constants';
import KnownAddressModel, { type KnownAddress } from '../models/mongo/known-addresses';
import helperService from './HelperService';

class AdminService {
    protected helperService = helperService;

    async isHuntAdmin(address: addressId, authSignature: { s: string; t: string; k: string }): Promise<boolean> {
        const { data = { isAdmin: false } } = await this.helperService.http.get(
            `${HUNT_SERVICE_URL}/api/v1/admin/${address}`,
            {
                params: {
                    ...authSignature,
                },
            },
        );

        return data.isAdmin;
    }

    async getKnownAddressInfo(address: addressId): Promise<KnownAddress | null> {
        return KnownAddressModel.findOne({ address }, { _id: false, __v: false }).lean();
    }

    async getKnownAddresses(): Promise<KnownAddress[]> {
        return KnownAddressModel.find({}, { _id: false, __v: false }).lean();
    }

    async createKnownAddresses(data: KnownAddress): Promise<KnownAddress> {
        const doc = await KnownAddressModel.findOne({ address: data.address }, { _id: false, __v: false }).lean();

        if (!doc) {
            return KnownAddressModel.create(data);
        }

        return doc;
    }

    async replaceKnownAddress(address: string, data: KnownAddress): Promise<KnownAddress> {
        return KnownAddressModel.findOneAndReplace(
            { address },
            { address, ...data },
            { upsert: true, new: true, projection: { _id: false, __v: false } },
        ).lean();
    }

    async updateKnownAddress(data: KnownAddress): Promise<KnownAddress> {
        return KnownAddressModel.findOneAndUpdate(
            { address: data.address },
            { $set: data },
            { upsert: true, new: true, projection: { _id: false, __v: false } },
        ).lean();
    }

    async getKnownReferrersAddressInfo(address: addressId): Promise<KnownReferrers | null> {
        return KnownReferrersModel.findOne({ address }, { _id: false, __v: false }).lean();
    }

    async getKnownReferrersAddresses(): Promise<KnownAddress[]> {
        return KnownReferrersModel.find({}, { _id: false, __v: false }).lean();
    }

    async createKnownReferrersAddresses(data: KnownAddress): Promise<KnownAddress> {
        const doc = await KnownReferrersModel.findOne({ address: data.address }, { _id: false, __v: false }).lean();

        if (!doc) {
            return KnownReferrersModel.create(data);
        }

        return doc;
    }

    async replaceKnownReferrersAddress(address: string, data: KnownAddress): Promise<KnownAddress> {
        return KnownReferrersModel.findOneAndReplace(
            { address },
            { address, ...data },
            { upsert: true, new: true, projection: { _id: false, __v: false } },
        ).lean();
    }

    async updateKnownReferrersAddress(data: KnownAddress): Promise<KnownAddress> {
        return KnownReferrersModel.findOneAndUpdate(
            { address: data.address },
            { $set: data },
            { upsert: true, new: true, projection: { _id: false, __v: false } },
        ).lean();
    }
}

const adminService = new AdminService();

export default adminService;
