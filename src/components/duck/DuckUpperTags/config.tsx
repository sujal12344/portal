import { ReactNode } from 'react';
import { TFunction } from 'react-i18next';

import { IProps as UpperTagProps } from '$/components/common/Tag';
import { TUpperTagsData } from '$/types/ui/tags';

interface IGetUpperTags extends TUpperTagsData {
    t: TFunction;
}

type TGetUpperTags = {
    isRender: boolean;
    content: ReactNode;
    id: string;
    mod?: string;
    theme?: UpperTagProps['theme'];
    tooltipText?: string;
};

const getUpperTags = (params: IGetUpperTags): TGetUpperTags[] => {
    const { assetId, onLegacyFarming } = params;

    return [
        {
            isRender: onLegacyFarming || false,
            content: `Legacy Farming`,
            id: `num_${assetId}`,
            theme: 'blue',
        },
    ];
};

export default getUpperTags;
