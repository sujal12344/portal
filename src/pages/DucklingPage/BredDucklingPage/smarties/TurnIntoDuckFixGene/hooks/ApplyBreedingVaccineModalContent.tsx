import React, { memo, useEffect, useMemo, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';

import { split } from '$shared/utils';
import { IArtefact } from '$shared/types';

import breedingService from '$/services/api/breeding';
import ducksService from '$/services/api/ducks';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import Preloader from '$/components/common/Preloader';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import DuckPreview from '$/pages/HatchDuckPage/DuckPreview/DuckPreview';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { ROUTES } from '$/constants';

import classes from './Modal.module.css';
import Gene from './Gene';

interface Props {
    activeBreedingTx: txId;
    item: IArtefact | undefined;
    ducklingId: string;
    authType: string;
    userAddress: string;
    extraFee: number | undefined;
}

const ApplyBreedingVaccineModalContent = ({
    activeBreedingTx,
    item,
    ducklingId,
    authType,
    userAddress,
    extraFee,
}: Props): JSX.Element => {
    const [isLoading, setLoading] = useState(false);
    const [showDuck, setShowDuck] = useState(false);
    const [duck, setDuck] = useState({ name: '', assetId: '', image: '' });
    const [parentsGenes, setParentsGenes] = useState<[string[], string[]]>([[], []]);
    const [resultDuckGenes, setResultDuckGenes] = useState<string[]>([]);
    const [fromParent, setFromParent] = useState<number>();
    const [fixedGenePosition, setFixedGenePosition] = useState<number>();
    const { t } = useTranslation();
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

    const applyBreedingVaccine = useEffectiveCallback(async () => {
        if (fromParent === undefined || fixedGenePosition === undefined || item === undefined) {
            throw new Error('You need to pick a gene or item error');
        }
        setLoading(true);
        const parentGene = fromParent === 1 ? 0 : 1;
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.applyBreedingVaccineArtefact,
                authType,
                activeBreedingTx,
                ducklingId,
                item.assetId,
                parentGene as integer,
                fixedGenePosition as integer,
                extraFee,
            );
            await waitForTransaction();
            setLoading(false);
            const duckData = await breedingService.getBreededDuck(userAddress, activeBreedingTx);
            const duckImage = await ducksService.getDuckImageByAssetId(duckData.assetId);
            duckData.image = duckImage;

            if (duckData) {
                setDuck(duckData);
                setShowDuck(true);
            }
            setLoading(true);
            showSuccessMessage(t, 'ducklings.turned_into_duck');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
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
    const exitClick = () => {
        const pathToRedirect = generatePath(ROUTES.DUCK_NO_TAB, {
            nftId: duck.assetId,
        });
        window.location.replace(pathToRedirect);
    };
    useEffect(() => {
        if (showDuck) {
            setLoading(false);
        }
    }, [showDuck]);
    if (showDuck) {
        return (
            <div>
                <Title as="h3" size="h2">
                    <Trans i18nKey="incubator.hatching.success_message" />
                </Title>
                <DuckPreview name={duck.name} assetId={duck.assetId} duckImg={duck.image} />
                <Button fluid size="big" onClick={exitClick}>
                    <Trans i18nKey="breeding.breeding_vaccine.close" />
                </Button>
            </div>
        );
    }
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
