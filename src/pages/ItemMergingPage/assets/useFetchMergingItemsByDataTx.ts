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
        const props = newData[name];
        const defaultData: RecipeDataProps = {
            name,
            baseItem: props.baseItem,
            amount: props.amount,
            prize: props.endItem,
            assetId: props.asset,
            assetValue: props.price,
        };
        let finalData = defaultData;

        if (props.secondaryItem && props.secondaryItemAmount) {
            const secondItemData = {
                secondaryItem: props?.secondaryItem,
                secondaryItemAmount: props?.secondaryItemAmount,
            };
            finalData = { ...finalData, ...secondItemData };
        }

        if (props.ducklingsPercent) {
            finalData = { ...finalData, ducklingsPercent: props.ducklingsPercent };
        }

        if (props.genValue) {
            finalData = { ...finalData, genValue: props.genValue };
        }
        if (props.ducklingsPercent) {
            finalData = { ...finalData, ducklingsPercent: props.ducklingsPercent };
        }

        return finalData;
    }) as RecipeDataProps[];

    return { data: recipeData };
};

export default useFetchMergingItemsByDataTx;
