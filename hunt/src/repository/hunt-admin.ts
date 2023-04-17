import { HuntAdmin } from '../database';

const huntAdminsRepository = {
    async isAdmin(address: string): Promise<boolean> {
        const exists = await HuntAdmin.exists({ address }).lean().exec();

        return !!exists;
    },
};

export default huntAdminsRepository;
