import { Assets } from '$shared/constants';
import { getAddress } from '$shared/domain/constants';
import { urlString } from '$shared/utils';
import type CommonHelperService from '../helper';

const AMM_DAPP_ADDRESS = getAddress('AMM_DAPP_ADDRESS');

abstract class CommonAMMPoolService {
    protected abstract helperService: CommonHelperService;
    protected abstract API_URL: string;

    getAvailableAssets = async (): Promise<string[]> => {
        const { data: staticTokenIds } = await this.helperService.fetchData(
            urlString(`addresses/data/${AMM_DAPP_ADDRESS}`, {
                key: ['static_tokenIds'],
            }),
            false,
        );
        const { value } = staticTokenIds[0];
        return value.split(',');
    };

    getAssetToAssetPrice = async (fromAssetId: string, toAssetId: string): Promise<number> => {
        if (fromAssetId === toAssetId) {
            return Promise.resolve(1);
        }

        const { data: globalBalances } = await this.helperService.fetchData(
            urlString(`addresses/data/${AMM_DAPP_ADDRESS}`, {
                matches: 'global_.*?_balance',
            }),
            false,
        );

        const { value: fromAssetBalance } = globalBalances.find(
            ({ key }) => key === `global_${fromAssetId}_balance`,
        ) ?? { value: 0 };
        const { value: toAssetBalance } = globalBalances.find(({ key }) => key === `global_${toAssetId}_balance`) ?? {
            value: 0,
        };

        return fromAssetBalance / toAssetBalance;
    };
}

export default CommonAMMPoolService;
