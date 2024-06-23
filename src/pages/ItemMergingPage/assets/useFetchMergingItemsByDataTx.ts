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
            key.endsWith('price') || key.endsWith('amount') || key.endsWith('asset') || key.endsWith('endItem'),
    );

    results.forEach((item) => {
        const [, name, key] = item.key.split('_');
        if (!newData[name]) {
            newData[name] = {};
        }
        newData[name][key] = item.value;
    });
    const recipeData = Object.keys(newData).map((name) => ({
        name,
        amount: newData[name].amount,
        assetId: newData[name].asset,
        assetValue: newData[name].price,
        prize: newData[name].endItem,
    })) as RecipeDataProps[];
    return { data: recipeData };
};

export default useFetchMergingItemsByDataTx;
