import cn from 'classnames';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import Tag, { IProps as TagProps } from '$/components/common/Tag';
import { TTagsAnimalData } from '$/types/ui/tags';

import st from './AnimalTags.module.scss';
import getTags from './config';

interface IProps {
    className?: string;
    tagClassName?: string;
    data: TTagsAnimalData;
    size?: TagProps['size'];
}

const AnimalTags: FC<IProps> = ({ className, data, size = 'small', tagClassName }) => {
    const { t } = useTranslation();

    let geneType = '';
    let genes = '';
    const genotype = data.name.split('-')[1];

    for (let i = 0; i < genotype.length; i++) {
        if (i % 2 === 0) {
            geneType += genotype[i];
        } else {
            genes += genotype[i];
        }
    }
    const mutantGenes = `${geneType}\n${genes}`;
    return (
        <div className={cn(st.tags, className)}>
            {getTags({ ...data, t }).map(({ isRender, content, id, mod, tooltipText, theme }) => {
                let tText = tooltipText;
                if (theme === 'genotype' && tooltipText) {
                    tText = data.isMutant ? mutantGenes : tooltipText;
                }

                if (!isRender) {
                    return null;
                }

                return (
                    <Tag
                        key={id}
                        id={id}
                        className={cn(st.tag, mod, tagClassName)}
                        theme={theme}
                        size={size}
                        tooltipText={tText}
                        isMutant={data.isMutant}
                    >
                        {content}
                    </Tag>
                );
            })}
        </div>
    );
};

export default AnimalTags;
