import { useQuery } from 'react-query';

import { getAddress } from '$shared/domain/constants';
import { urlString } from '$shared/utils';

import helperService from '$/services/api/helper';

import { RecipeDataProps, SmartContractDataProps } from './types';

const useFetchMergingItemsByDataTx = (): { data: RecipeDataProps[] | [] } => {
    const { data } = useQuery(['merging-items', 'available'], () =>
        helperService.fetchData(
            urlString(`addresses/data/${getAddress('LOOT_BOXES_DAPP')}`, { matches: `.*(merge_).*` }),
        ),
    );
    if (!data) return { data: [] };

    const newData = {};
    const results: SmartContractDataProps[] = data.data.filter(
        ({ key }) =>
            key.endsWith('baseItem') ||
            key.endsWith('price') ||
            key.endsWith('amount') ||
            key.endsWith('asset') ||
            key.endsWith('endItem') ||
            key.endsWith('ducklingsPercent') ||
            key.endsWith('genValue') ||
            key.endsWith('secondaryItem') ||
            key.endsWith('secondaryItemAmount'),
    );

    results.forEach((item) => {
        const [, name, key] = item.key.split('_');
        if (!newData[name]) {
            newData[name] = {};
        }
        newData[name][key] = item?.value;
    });

    const recipeData = Object.keys(newData).map((name) => {
        const defaultData = {
            name,
            baseItem: newData[name].baseItem,
            amount: newData[name].amount,
            assetId: newData[name].asset,
            genValue: newData[name].genValue,
            ducklingsPercent: newData[name].ducklingsPercent,
            assetValue: newData[name].price,
            prize: newData[name].endItem,
        };
        if (newData[name].secondaryItem && newData[name].secondaryItemAmount) {
            const secondItemData = {
                secondaryItem: newData[name]?.secondaryItem,
                secondaryItemAmount: newData[name]?.secondaryItemAmount,
            };
            return { ...defaultData, ...secondItemData };
        }
        if (newData[name].ducklingsPercent) {
            const ducklingsPercentData = {
                ducklingsPercent: newData[name]?.ducklingsPercent,
            };
            return { ...defaultData, ...ducklingsPercentData };
        }

        return defaultData;
    }) as RecipeDataProps[];

    return { data: recipeData };
};

export default useFetchMergingItemsByDataTx;
