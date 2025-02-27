import { useQuery } from 'react-query';

import { getAddress } from '$shared/domain/constants';

import helperService from '$/services/api/helper';
import { BLOCKCHAIN_URL } from '$/constants';

import { PropsType, RecipeDataProps, SmartContractDataProps } from './types';

const useFetchMergingItemsByDataTx = (): { data: RecipeDataProps[] | []; isFetched: boolean } => {
    const { data, isFetched } = useQuery(['merging-items', 'available'], async () =>
        helperService.http.get(`${BLOCKCHAIN_URL}/addresses/data/${getAddress('LOOT_BOXES_DAPP')}`, {
            params: { matches: '.*(merge_).*' },
        }),
    );

    if (!data) return { data: [], isFetched };
    const relevantKeys = new Set<keyof PropsType>([
        'baseItem',
        'price',
        'amount',
        'asset',
        'endItem',
        'ducklingsPercent',
        'genValue',
        'secondaryItem',
        'secondaryItemAmount',
    ]);

    const newData: Record<string, Partial<PropsType>> = {};

    (data.data as SmartContractDataProps[]).forEach(({ key, value }) => {
        const keySuffix = key.split('_').pop() as keyof PropsType;
        if (relevantKeys.has(keySuffix)) {
            const [, name, subKey] = key.split('_');
            if (!newData[name]) {
                newData[name] = {};
            }
            newData[name][subKey as string] = value;
        }
    });

    // Criar `recipeData` com os dados transformados
    const recipeData = Object.entries(newData).map(([name, props]) => {
        const defaultData = {
            name,
            baseItem: props.baseItem,
            amount: props.amount,
            prize: props.endItem,
            assetId: props.asset,
            assetValue: props.price,
        };

        return {
            ...defaultData,
            ...(props.secondaryItem &&
                props.secondaryItemAmount && {
                    secondaryItem: props.secondaryItem,
                    secondaryItemAmount: props.secondaryItemAmount,
                }),
            ...(props.ducklingsPercent && { ducklingsPercent: props.ducklingsPercent }),
            ...(props.genValue && { genValue: props.genValue }),
        };
    });

    return { data: recipeData as RecipeDataProps[], isFetched };
};

export default useFetchMergingItemsByDataTx;
