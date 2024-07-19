/* eslint-disable react/no-array-index-key */
import { memo, useEffect, useMemo, useState } from 'react';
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
import DuckPreview from '$/pages/HatchDuckPage/components/DuckPreview/DuckPreview';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { ROUTES } from '$/constants';
import Modal from '$/components/common/Modal';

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

type Genes = {
    parent: number;
    genes: string;
};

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
    const [isShown, setIsShown] = useState(false);
    const [duck, setDuck] = useState({ name: '', assetId: '', image: '' });
    const [parentsGenes, setParentsGenes] = useState<[string[], string[]]>([[], []]);
    const [resultDuckGenes, setResultDuckGenes] = useState<Genes[]>([]);
    const [fromParent, setFromParent] = useState<number>(0);
    const [fixedGenePosition, setFixedGenePosition] = useState<number>();
    const { t } = useTranslation();
    const arrayEmpty = Array.from({ length: 8 }, () => ({ parent: 0, genes: '-' })) as Genes[];

    const [arrayGenes, setArrayGenes] = useState<Genes[]>([]);

    const onClose = () => {
        setIsShown(false);
    };
    const shuffleResultGene = useEffectiveCallback((...parents: [string[], string[]]) => {
        const [firstParent, secondParent] = parents;

        setResultDuckGenes(
            firstParent.map((_, position) => {
                if (fromParent && fixedGenePosition === position) {
                    return { parent: fromParent, genes: parents[fromParent][position] };
                }

                const firstDuckGene = firstParent[position];
                const secondDuckGene = secondParent[position];

                return Math.random() < 0.5 ? { parent: 0, genes: firstDuckGene } : { parent: 1, genes: secondDuckGene };
            }),
        );
    });

    useEffect(() => {
        setLoading(true);

        breedingService
            .getActiveBreeding(activeBreedingTx)
            .then(({ firstAnimal, secondAnimal }) => {
                const [, firstAnimalGene] = split(firstAnimal.name, '-');
                const [, secondAnimalGene] = split(secondAnimal.name, '-');
                const firstAnimalGenes = firstAnimalGene.split('');
                const secondAnimalGenes = secondAnimalGene.split('');

                setParentsGenes([firstAnimalGenes, secondAnimalGenes]);
                shuffleResultGene(firstAnimalGenes, secondAnimalGenes);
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

        const parent = fromParent === 0 ? 1 : 2;
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.applyBreedingVaccineArtefact,
                authType,
                activeBreedingTx,
                ducklingId,
                item.assetId,
                parent as integer,
                fixedGenePosition as integer,
                extraFee,
            );
            await waitForTransaction();
            setLoading(false);
            const duckData = await breedingService.getBreededAnimal(userAddress, activeBreedingTx);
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
        const selectConfirmeGene: Genes[] = [...arrayEmpty];

        const genes = parentsGenes[parent][position];
        selectConfirmeGene[position] = { parent, genes };
        newGenes[position] = { parent, genes };
        setArrayGenes(selectConfirmeGene);

        setResultDuckGenes(newGenes);
        setFromParent(parent);
        setFixedGenePosition(position);
    });

    const handleGeneClick = useEffectiveCallback((position: number, parent: number) => {
        vaccinate(parent ? 0 : 1, position);
    });

    const resultDuckImg = useMemo(
        () => ducksService.getImageByGenotype(resultDuckGenes.map((g) => g.genes).join('')),
        [resultDuckGenes],
    );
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
                        .map(({ genes, parent }, position) => ({
                            key: `${genes}-${position}`,
                            genes,
                            position,
                            parent,
                        }))
                        .map(({ key, position, genes, parent }) => (
                            <Gene
                                key={key}
                                gene={genes}
                                parent={parent}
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
                    onClick={() => {
                        setIsShown(true);
                    }}
                >
                    <Trans i18nKey="breeding.breeding_vaccine.apply" />
                </Button>
                <div className="modal show" style={{ display: 'block', position: 'initial', zIndex: 9999 }}>
                    <Modal isShown={isShown} onClose={onClose} overlayClassName={classes.modal}>
                        <div>
                            <Title as="h3" size="h2">
                                The gene correct?
                            </Title>
                            <div className={classes.genes}>
                                {arrayGenes.map(({ genes, parent }, index) => (
                                    <Gene
                                        key={index + genes}
                                        gene={genes}
                                        position={index}
                                        parent={parent}
                                        chosen={index === fixedGenePosition}
                                        onClick={() => {}}
                                    />
                                ))}
                            </div>
                            <Button fluid size="big" className={classes.buttonConfirm} onClick={applyBreedingVaccine}>
                                Confirm
                            </Button>
                        </div>
                    </Modal>
                </div>
            </div>
        </div>
    );
};

export default memo(ApplyBreedingVaccineModalContent);
