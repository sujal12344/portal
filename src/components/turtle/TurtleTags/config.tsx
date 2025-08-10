import { ReactNode } from 'react';
import { TFunction } from 'react-i18next';

import { IProps as TagProps } from '$/components/common/Tag';
import { TTagsAnimalData } from '$/types/ui/tags';

interface IGetTags extends TTagsAnimalData {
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
        canBreed = true,
        animalNumber,
        generationName,
        generationNumber,
        name,
        farmingPower,
        farmingColor,
        t,
        withoutGeneration,
    } = params;
    return [
        {
            isRender: Boolean(animalNumber),
            content: `#${animalNumber}`,
            id: `num_${assetId}`,
            theme: 'genotype',
        },
        {
            isRender: true,
            content: name.replace('TRTL-', ''),
            id: `genotype_${assetId}`,
            theme: 'genotype',
            tooltipText: t('turtle.genotype'),
        },
        {
            isRender: !withoutGeneration,
            content: generationName,
            id: `generation_${assetId}`,
            mod: bgColor,
            tooltipText: t('common.generation_tooltip', { number: generationNumber ?? 'N/A' }),
        },
        {
            isRender: true,
            content: (
                <>
                    {t('turtle.farm_power')}
                    <strong> {farmingPower}</strong>
                </>
            ),
            id: `rarity_${assetId}`,
            mod: farmingColor,
            tooltipText: t('turtle.farm_power'),
        },
        {
            isRender: canBreed || false,
            content: t('common.can_breed'),
            id: `can_breed_${assetId}`,
            theme: 'green',
        },
        {
            isRender: !canBreed,
            content: t('common.sterile'),
            id: `sterile_${assetId}`,
            theme: 'red',
        },
    ];
};

export default getTags;
