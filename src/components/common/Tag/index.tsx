import cn from 'classnames';
import { FC } from 'react';

import type { TagTheme } from '$/types/ui/tags';

import Text from '../Text';
import st from './Tag.module.scss';
import Tooltip from '../Tooltip';
import { useTranslation } from 'react-i18next';

export interface IProps {
    className?: string;
    id?: string;
    size?: 'small' | 'medium' | 'large';
    title?: string;
    tooltipText?: string;
    theme?: TagTheme;
    isMutant?: boolean;
}

const Tag: FC<IProps> = ({ children, title, className, size = 'small', theme = '', tooltipText, isMutant = false }) => {
    const { t } = useTranslation();
    const tag = (
        <Text className={cn(st.tag, st[size], st[theme], className)} color="white" size="small">
            {title || children}
        </Text>
    );

    if (isMutant && tooltipText && theme === 'genotype') {
        const tText = tooltipText.split('\n');
        const geneClass = tText[0];
        const genes = tText[1];
        let genePairs: string[] = [];

        for (let i = 0; i < genes.length; i++) {
            genePairs.push(`${geneClass[i]}${genes[i]}${[i]}`);
        }

        return (
            <Tooltip position="top" target={tag}>
                <div className={st.geneContainer}>
                    <div className={st.geneTitle}>
                        <p>{t('portfolio.tooltips.mutant_gene.gene_class')}</p>
                        <p>{t('portfolio.tooltips.mutant_gene.gene')}</p>
                    </div>
                    <div className={st.geneContainer}>
                        {genePairs.map((gene) => {
                            const geneClass = gene[0];
                            const geneName = gene[1];

                            return (
                                <div key={gene[2]} className={st.gene}>
                                    <p>{geneClass}</p>
                                    <p>{geneName}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </Tooltip>
        );
    }

    if (tooltipText) {
        return (
            <Tooltip position="top" target={tag} className={st.tooltip}>
                {tooltipText}
            </Tooltip>
        );
    }

    return tag;
};

export default Tag;
