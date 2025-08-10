import { useQuery } from '@tanstack/react-query';

import { PropsType, RecipeDataProps, SmartContractDataProps } from './types';
import artefactService from '$/services/api/artefact';

const useFetchMergingItemsByDataTx = (): { data: RecipeDataProps[] | []; isFetched: boolean } => {
    const { data = [], isFetched } = useQuery({
        queryKey: ['merging-items', 'available'],
        queryFn: async () => artefactService.fetchDataMatch('.*(merge_).*'),
    });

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

    (data as SmartContractDataProps[]).forEach(({ key, value }) => {
        const keySuffix = key.split('_').pop() as keyof PropsType;
        if (relevantKeys.has(keySuffix)) {
            const [, name, subKey] = key.split('_');
            if (!newData[name]) {
                newData[name] = {};
            }
            newData[name][subKey as string] = value;
        }
    });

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
