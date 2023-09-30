import { getAddress } from '../../domain/constants';
import { int } from '../../utils';
import AbstractDataFetcher from '../AbstractDataFetcher';
import type { Available } from './data-types';

const COUPONS_DAPP_ADDRESS = getAddress('COUPONS_DAPP');

abstract class CommonCouponsService extends AbstractDataFetcher {
    protected DAPP_ADDRESS = COUPONS_DAPP_ADDRESS;

    fetchAvailableCoupons = async (userAddress: addressId): Promise<integer> => {
        const available = await this.fetchDataByKey<Available>(`${userAddress}_active`);

        return available?.value ?? int(0);
    };

    calculateDiscountedPrice = (price: integer, availableCoupons: integer): integer => {
        return Math.max(price - availableCoupons, 0) as integer;
    };

    calculateDiscountedPriceTurtles = (price: integer, availableCoupons: integer): integer => {
        const halfPrice = price / 2;
        return (halfPrice + Math.max(halfPrice - availableCoupons, 0)) as integer;
    };

    calculateSpentCoupons = (price: integer, availableCoupons: integer): integer => {
        return Math.min(price, availableCoupons) as integer;
    };

    getDailyTasksCompleted = async (userAddress: addressId) => {
        const tasksList: { name: string; value: number }[] = [];
        const tasks = await this.helperService.getDailyTasks(userAddress);
        Object.keys(tasks).forEach((task) => {
            const taskCompleted = tasks[task];
            const nameAction = taskCompleted.key.split('_')[1];
            const valueAction = taskCompleted.value;
            const action = {
                name: nameAction,
                value: valueAction,
            };
            tasksList.push(action);
        });
        return tasksList;
    };
}

export default CommonCouponsService;
