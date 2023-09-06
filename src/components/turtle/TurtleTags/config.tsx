import { ReactNode } from 'react';
import { TFunction } from 'react-i18next';

import { TURTLE_GENERATION_NAMES } from '$shared/constants';

import { IProps as TagProps } from '$/components/common/Tag';
import { TTagsData, TTagsTurtleData } from '$/types/ui/tags';

const isBreedLater = (generationName) => {
    const sortedTurtle = Object.keys(TURTLE_GENERATION_NAMES).sort();
    const { name } = TURTLE_GENERATION_NAMES[sortedTurtle[sortedTurtle.length - 1]];
    return generationName === name;
};

interface IGetTags extends TTagsTurtleData {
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
        turtleNumber,
        generationName,
        generationNumber,
        name,
        t,
        withoutGeneration,
    } = params;
    return [
        {
            isRender: Boolean(turtleNumber),
            content: `#${turtleNumber}`,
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
            tooltipText: t('common.generation_tooltip', { number: generationNumber }),
        },
        {
            isRender: isBreedLater(generationName),
            content: t('common.breed_later'),
            id: `breed_later_${assetId}`,
            theme: 'green',
        },
        {
            isRender: canBreed,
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
