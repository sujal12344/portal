import React, { memo, useEffect, useMemo, useState } from 'react';
import { Trans } from 'react-i18next';

import { split } from '$shared/utils';

import breedingService from '$/services/api/breeding';
import ducksService from '$/services/api/ducks';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import Preloader from '$/components/common/Preloader';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import Gene from './Gene';
import classes from './Modal.module.css';

interface Props {
    activeBreedingTx: txId;
    onSuccess: (params: { fromParent: number; position: number }) => void;
}

const ApplyBreedingVaccineModalContent = ({ activeBreedingTx, onSuccess }: Props): JSX.Element => {
    const [isLoading, setLoading] = useState(false);
    const [parentsGenes, setParentsGenes] = useState<[string[], string[]]>([[], []]);
    const [resultDuckGenes, setResultDuckGenes] = useState<string[]>([]);
    const [fromParent, setFromParent] = useState<number>();
    const [fixedGenePosition, setFixedGenePosition] = useState<number>();

    const shuffleResultGene = useEffectiveCallback((...parents: [string[], string[]]) => {
        const [firstParent, secondParent] = parents;

        setResultDuckGenes(
            firstParent.map((_, position) => {
                if (fromParent && fixedGenePosition === position) {
                    return parents[fromParent][position];
                }

                const firstDuckGene = firstParent[position];
                const secondDuckGene = secondParent[position];

                return Math.random() < 0.5 ? firstDuckGene : secondDuckGene;
            }),
        );
    });

    useEffect(() => {
        setLoading(true);

        breedingService
            .getActiveBreeding(activeBreedingTx)
            .then(({ firstDuck, secondDuck }) => {
                const [, firstDuckGene] = split(firstDuck.name, '-');
                const [, secondDuckGene] = split(secondDuck.name, '-');
                const firstDuckGenes = firstDuckGene.split('');
                const secondDuckGenes = secondDuckGene.split('');

                setParentsGenes([firstDuckGenes, secondDuckGenes]);
                shuffleResultGene(firstDuckGenes, secondDuckGenes);
            })
            .finally(() => {
                setLoading(false);
            });
    }, [activeBreedingTx, shuffleResultGene]);

    useEffect(() => {
        const timerId = setInterval(() => shuffleResultGene(...parentsGenes), 2000);

        return () => clearInterval(timerId);
    }, [parentsGenes, shuffleResultGene, fixedGenePosition, fromParent]);

    const applyBreedingVaccine = useEffectiveCallback(async () => {
        if (fromParent === undefined || fixedGenePosition === undefined) {
            throw new Error('You need to pick a gene');
        }
        setLoading(true);
        await onSuccess({ fromParent: fromParent + 1, position: fixedGenePosition });
        setLoading(false);
    });

    const vaccinate = useEffectiveCallback((parent: number, position: number) => {
        const newGenes = [...resultDuckGenes];

        newGenes[position] = parentsGenes[parent][position];

        setResultDuckGenes(newGenes);
        setFromParent(parent);
        setFixedGenePosition(position);
    });

    const handleGeneClick = useEffectiveCallback((position: number) => vaccinate(fromParent === 1 ? 0 : 1, position));

    const resultDuckImg = useMemo(() => ducksService.getImageByGenotype(resultDuckGenes.join('')), [resultDuckGenes]);

    if (isLoading) {
        return <Preloader />;
    }

    return (
        <div className={classes.body}>
            <div className={classes.content}>
                <Title as="h3" size="h2" className={classes.title}>
                    <Trans i18nKey="breeding.breeding_vaccine.title" />
                </Title>
                <Text as="p">
                    <Trans i18nKey="breeding.breeding_vaccine.description" />
                </Text>
                <div className={classes.genes}>
                    {resultDuckGenes
                        .map((gene, position) => ({ key: `${gene}-${position}`, gene, position }))
                        .map(({ key, position, gene }) => (
                            <Gene
                                key={key}
                                gene={gene}
                                position={position}
                                chosen={position === fixedGenePosition}
                                onClick={handleGeneClick}
                            />
                        ))}
                </div>
                <div className={classes.image}>
                    <img src={resultDuckImg} alt="result duck" />
                </div>

                <Button
                    fluid
                    size="big"
                    disabled={fromParent === undefined || fixedGenePosition === undefined}
                    onClick={applyBreedingVaccine}
                >
                    <Trans i18nKey="breeding.breeding_vaccine.apply" />
                </Button>
            </div>
        </div>
    );
};

export default memo(ApplyBreedingVaccineModalContent);
