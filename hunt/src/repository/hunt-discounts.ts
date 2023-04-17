import type { IHuntDiscountEntry } from '../config/types';
import HuntDiscountsModel from '../database/models/hunt-discounts';
import CacheMap from '../structures/CacheMap';

const filterByTime = (discounts: IHuntDiscountEntry[]): IHuntDiscountEntry[] => {
    const now = Date.now();

    return discounts.filter((discount) => {
        if (discount.since && now < discount.since.valueOf()) {
            return false;
        }

        if (discount.until && now > discount.until.valueOf()) {
            return false;
        }

        return true;
    });
};

const sumUpDiscounts = (discounts: IHuntDiscountEntry[]): number =>
    (100 - discounts.reduce((res, { amount }) => (res * (100 - amount)) / 100, 100)) / 100;

const ropeDiscountCache = new CacheMap({ ttl: 360_000 });

const huntDiscountsRepository = {
    async getRopeDiscount(userAddress: string): Promise<number> {
        return ropeDiscountCache.getOr(userAddress, async () => {
            const userDiscounts = await HuntDiscountsModel.find({
                features: 'ROPE',
                addresses: { $in: [userAddress, '*'] },
            })
                .lean()
                .exec();

            return sumUpDiscounts(filterByTime(userDiscounts));
        });
    },
};

export default huntDiscountsRepository;
