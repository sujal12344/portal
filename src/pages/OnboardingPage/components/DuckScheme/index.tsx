import cn from 'classnames';
import { forwardRef, ReactNode } from 'react';

import Text from '$/components/common/Text';

import st from './DuckScheme.module.scss';

interface Props {
    className?: string;
    imgClassName?: string;
    nameClassName?: string;
    genotypeClassName?: string;
    geneClassName?: string;
    showAttributes?: boolean;
    highlightName?: boolean;
    highlightGenotype?: boolean;
    tags?: ReactNode;
    genotype: string;
    duckName: string;
    imgSrc?: string;
}

const DuckScheme = forwardRef<HTMLDivElement, Props>(
    (
        {
            genotype,
            duckName,
            imgSrc,
            showAttributes,
            highlightName,
            highlightGenotype,
            className,
            imgClassName,
            nameClassName,
            genotypeClassName,
            geneClassName,
            tags,
        },
        ref,
    ): JSX.Element => (
        <div ref={ref} className={cn(st.container, className)}>
            <div className={st.top}>
                <ul className={cn(st.attributes, { [st.showAttributes]: showAttributes })}>
                    <li className={st.attribute}>
                        <Text transparent>Hair</Text> <Text color="white">{genotype[0]}</Text>
                    </li>
                    <li className={st.attribute}>
                        <Text transparent>Eyebrows</Text> <Text color="white">{genotype[1]}</Text>
                    </li>
                    <li className={st.attribute}>
                        <Text transparent>Tail</Text> <Text color="white">{genotype[2]}</Text>
                    </li>
                    <li className={st.attribute}>
                        <Text transparent>
                            Left
                            <br />
                            Wing
                        </Text>{' '}
                        <Text color="white">{genotype[3]}</Text>
                    </li>
                </ul>

                <img className={cn(st.img, imgClassName)} src={imgSrc} alt="" />

                <ul className={cn(st.attributes, { [st.showAttributes]: showAttributes })}>
                    <li className={st.attribute}>
                        <Text transparent>Eyes</Text> <Text color="white">{genotype[4]}</Text>
                    </li>
                    <li className={st.attribute}>
                        <Text transparent>Face</Text> <Text color="white">{genotype[5]}</Text>
                    </li>
                    <li className={st.attribute}>
                        <Text transparent>
                            Right
                            <br />
                            Wing
                        </Text>{' '}
                        <Text color="white">{genotype[6]}</Text>
                    </li>
                    <li className={st.attribute}>
                        <Text transparent>Body</Text> <Text color="white">{genotype[7]}</Text>
                    </li>
                </ul>
            </div>

            <Text
                as="p"
                size="large"
                align="center"
                transparent={!highlightName}
                className={cn(st.duckName, nameClassName)}
            >
                {duckName}
            </Text>

            <Text as="div" align="center" className={cn(st.genotype, genotypeClassName)}>
                {genotype.split('').map((gene, i) => (
                    <Text
                        as="span"
                        // eslint-disable-next-line react/no-array-index-key
                        key={gene + i}
                        className={cn(st.gene, { [st.transparent]: !highlightGenotype }, geneClassName)}
                    >
                        {gene}
                    </Text>
                ))}
            </Text>

            <div className={st.tags}>{tags}</div>
        </div>
    ),
);

DuckScheme.displayName = 'DuckScheme';
export default DuckScheme;
