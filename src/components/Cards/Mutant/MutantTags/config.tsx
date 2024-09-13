import React, { ReactNode } from 'react';
import { TFunction } from 'react-i18next';

import { IProps as TagProps } from '$/components/common/Tag';
import { TTagsMutantData } from '$/types/ui/tags';
import { getRarityName } from '$/components/old-pages/Portfolio/misc';

interface IGetTags extends TTagsMutantData {
    t: TFunction;
}

type TGetTags = {
    isRender: boolean;
    content: ReactNode;
    id: string;
    mod?: string;
    theme?: TagProps['theme'];
    tooltipText?: string;
};

const getTags = (params: IGetTags): TGetTags[] => {
    const {
        assetId,
        bgColor = '',
        mutantNumber,
        generationName,
        generationNumber,
        t,
        withoutGeneration,
        description,
        rarity,
        rarityColor,
        farmingPower,
        farmingColor,
    } = params;
    return [
        {
            isRender: Boolean(mutantNumber),
            content: `#${mutantNumber}`,
            id: `num_${assetId}`,
            theme: 'genotype',
        },
        {
            isRender: true,
            content: description,
            id: `genotype_${assetId}`,
            theme: 'genotype',
            tooltipText: t('mutant.genotype'),
        },
        {
            isRender: !withoutGeneration,
            content: generationName,
            id: `generation_${assetId}`,
            mod: bgColor,
            tooltipText: t('common.generation_tooltip', { number: generationNumber }),
        },
        {
            isRender: rarity !== undefined,
            content: (
                <>
                    {t('duck.rarity')}
                    <strong>{rarity?.toFixed(0)}%</strong>
                </>
            ),
            id: `rarity_${assetId}`,
            mod: rarityColor,
            tooltipText: getRarityName(rarity, t),
        },
        {
            isRender: farmingPower !== undefined,
            content: (
                <>
                    {t('animal.farm_power')}
                    <strong> {farmingPower?.toFixed(0)}</strong>
                </>
            ),
            id: `stakedBefore_${assetId}`,
            mod: farmingColor,
            tooltipText: t('animal.farm_power'),
        },
    ];
};

export default getTags;
