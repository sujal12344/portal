/* eslint-disable @typescript-eslint/no-explicit-any */
import type { ICommonPageProps, ICommonPageState } from '$/components/old-pages/common.types';

import type { ICollectiveFarmType } from '../../../cache/cache-common/types';

export interface ICollectiveFarmsPageState extends ICommonPageState {
    collectiveFarms: ICollectiveFarmType[];
    returnUrlPath: string | null;
    amountToInvest: number;
    errorInAmount: string | null;
}

export interface ICollectiveFarmsPageProps extends ICommonPageProps {
    location: any;
    t: any;
}
