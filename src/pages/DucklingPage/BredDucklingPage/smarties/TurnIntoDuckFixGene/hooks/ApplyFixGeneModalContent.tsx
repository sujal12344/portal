/* eslint-disable react/no-array-index-key */
import { memo, useContext, useEffect, useMemo, useState } from 'react';
import { WithTranslation } from 'react-i18next';
import { generatePath, useNavigate } from 'react-router';

import { ANIMAL_PROPERTIES } from '$shared/constants';
import { ANIMAL_PREFIXES } from '$shared/enums';
import { AnimalType } from '$shared/types/animals';
import { capitalize, singularize, split } from '$shared/utils';

import Button from '$/components/common/Button';
import Modal from '$/components/common/Modal';
import Preloader from '$/components/common/Preloader';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import { ROUTES } from '$/constants';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import AnimalPreview from '$/pages/HatchAnimalPage/AnimalPreview';
import breedingService from '$/services/api/breeding';
import caninesService from '$/services/api/canines';
import caninesBreedingService from '$/services/api/canines-breeding/instance';
import ducksService from '$/services/api/ducks';
import felineBreedingService from '$/services/api/feline-breeding';
import felinesService from '$/services/api/felines';
import mutantsService from '$/services/api/mutants';
import mutantsBreedingService from '$/services/api/mutants-breeding';
import transactionService from '$/services/api/transaction';
import turtlesService from '$/services/api/turtles';
import turtlesBreedingService from '$/services/api/turtles-breeding';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

import Gene from './Gene';
import classes from './Modal.module.css';
import { IArtefactV2 } from '$shared/types/items';
import eaglesService from '$/services/api/eagles';
import eaglesBreedingService from '$/services/api/eagles-breeding';
import bullsService from '$/services/api/bulls';
import bullsBreedingService from '$/services/api/bulls-breeding';
import { breedingContext, claimContext } from '$/pages/AnimalBreedingPage/context';
import useArtefactUserV2 from '$/hooks/items/useArtefactUserV2';
import { SwalType } from '$/components/common/SwalWrapper/interface';
import openSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';

interface Props {
    activeBreedingTx: txId;
    animalType: AnimalType;
    animalHatchedId?: string;
    t: WithTranslation['t'];
}

type Genes = {
    parent: number;
    genes: string;
};

const ApplyFixGeneModalContent = ({ activeBreedingTx, animalHatchedId, animalType, t }: Props): JSX.Element => {
    const { authType, userAddress } = useAuth();
    const { data: items, refetch } = useArtefactUserV2(userAddress);
    const [isLoading, setIsLoading] = useState(false);
    const { setOpenFixGeneModal } = useContext(claimContext);
    const { setClaimedNftsId } = useContext(breedingContext);
    const [isShown, setIsShown] = useState(false);
    const [parentsGenes, setParentsGenes] = useState<[string[], string[]]>([[], []]);
    const [resultAnimalGenes, setResultAnimalGenes] = useState<Genes[]>([]);
    const [fromParent, setFromParent] = useState<number>(0);
    const [fixedGenePosition, setFixedGenePosition] = useState<number>();
    const [arrayGenes, setArrayGenes] = useState<Genes[]>([]);
    const navigate = useNavigate();
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const arrayEmpty = Array.from({ length: 8 }, () => ({ parent: 0, genes: '-' })) as Genes[];
    const animalTypeTranslation = animalType.toLowerCase();
    const animalProps = ANIMAL_PROPERTIES[animalType];
    const fixGeneItem =
        items === undefined ? ({} as IArtefactV2) : items.find((item) => item.name === 'ART-FIXGENE' && !item.lockedIn);
    let animalPrefix;
    let animalService;
    let animalBreedingService;
    switch (true) {
        case animalType === AnimalType.DUCKS:
            animalPrefix = ANIMAL_PREFIXES.DUCK;
            animalService = ducksService;
            animalBreedingService = breedingService;
            break;
        case animalType === AnimalType.TURTLES:
            animalPrefix = ANIMAL_PREFIXES.TURTLE;
            animalService = turtlesService;
            animalBreedingService = turtlesBreedingService;
            break;
        case animalType === AnimalType.CANINES:
            animalPrefix = ANIMAL_PREFIXES.CANI;
            animalService = caninesService;
            animalBreedingService = caninesBreedingService;
            break;
        case animalType === AnimalType.FELINES:
            animalPrefix = ANIMAL_PREFIXES.FELI;
            animalService = felinesService;
            animalBreedingService = felineBreedingService;
            break;
        case animalType === AnimalType.MUTANTS:
            animalPrefix = ANIMAL_PREFIXES.MTNT;
            animalService = mutantsService;
            animalBreedingService = mutantsBreedingService;
            break;
        case animalType === AnimalType.EAGLES:
            animalPrefix = ANIMAL_PREFIXES.EAGL;
            animalBreedingService = eaglesBreedingService;
            animalService = eaglesService;
            break;
        case animalType === AnimalType.BULLS:
            animalPrefix = ANIMAL_PREFIXES.BULL;
            animalBreedingService = bullsBreedingService;
            animalService = bullsService;
            break;
    }

    const onClose = () => {
        setIsShown(false);
    };
    const shuffleResultGene = useEffectiveCallback((...parents: [string[], string[]]) => {
        const [firstParent, secondParent] = parents;

        setResultAnimalGenes(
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
        setIsLoading(true);

        animalBreedingService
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
                setIsLoading(false);
            });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeBreedingTx, shuffleResultGene]);

    const capitalizedAnimalType = capitalize(
        singularize(t(`animals.${animalTypeTranslation}`, { ns: 'translations' })),
    );

    const applyFixGene = useEffectiveCallback(async () => {
        const parent = fromParent === 0 ? 1 : 2;

        if (!activeBreedingTx) return;
        if (typeof fixedGenePosition !== 'number' || !fixGeneItem) {
            throw new Error('You need to pick a gene or item error');
        }
        setIsLoading(true);
        try {
            setIsShown(false);
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.applyFixGeneArtefact,
                authType,
                activeBreedingTx,
                fixGeneItem.assetId,
                parent as integer,
                fixedGenePosition as integer,
                extraFee,
                animalPrefix,
                animalHatchedId,
            );
            const { tx } = await waitForTransaction();
            setClaimedNftsId([tx]);
            await refetch();

            const animalData = await animalBreedingService.getBreededAnimal(userAddress, activeBreedingTx);
            const animalImage = await animalService.getAnimalImageByAssetId(animalData.assetId);

            if (animalImage) {
                setOpenFixGeneModal(false);
                openSwalWrapper(SwalType.Simple, {
                    title: t('hatching_success_message', {
                        animalType: capitalizedAnimalType,
                    }),
                    html: (
                        <AnimalPreview
                            name={animalData.name}
                            assetId={animalData.assetId}
                            animalImg={animalImage}
                            color={animalProps.colors}
                            description={animalData.description}
                        />
                    ),
                    confirmButtonText: t('check_nft') + ' ' + capitalizedAnimalType,
                    showDenyButton: true,
                    denyButtonText: t('close'),
                    className: 'swal-modal-footer-blue-center',
                })?.then((value) => {
                    switch (value?.isConfirmed) {
                        case true: {
                            const pathToRedirect = generatePath(ROUTES[animalType], {
                                nftId: animalData.assetId,
                                tab: 'main',
                            });
                            navigate(pathToRedirect);
                            break;
                        }
                    }
                });
            }

            setIsLoading(false);
            showSuccessMessage(t, 'hatching_success_message', {
                animalType: capitalizedAnimalType,
            });
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    const handleChangeGene = useEffectiveCallback((parent: number, position: number) => {
        const newGenes = [...resultAnimalGenes];
        const selectConfirmeGene: Genes[] = [...arrayEmpty];

        const genes = parentsGenes[parent][position];
        selectConfirmeGene[position] = { parent, genes };
        newGenes[position] = { parent, genes };
        setArrayGenes(selectConfirmeGene);

        setResultAnimalGenes(newGenes);
        setFromParent(parent);
        setFixedGenePosition(position);
    });

    const handleGeneClick = useEffectiveCallback((position: number, parent: number) => {
        handleChangeGene(parent ? 0 : 1, position);
    });

    const resultAnimalImg = useMemo(
        () => animalService.getImageByGenotype(resultAnimalGenes.map((g) => g.genes).join('')),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [resultAnimalGenes],
    );
    if (isLoading) {
        return <Preloader />;
    }
    return (
        <div className={classes.body}>
            <div className={classes.content}>
                <Title as="h3" size="h2" className={classes.title}>
                    {t('art_fixgene.title')}
                </Title>
                <Text as="p">{t('art_fixgene.description')}</Text>
                <div className={classes.genes}>
                    {resultAnimalGenes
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
                    <img src={resultAnimalImg} alt="result animal" />
                </div>

                <Button
                    fluid
                    size="big"
                    disabled={fromParent === undefined || fixedGenePosition === undefined}
                    onClick={() => {
                        setIsShown(true);
                    }}
                >
                    {t('fix_gene_apply', { animalType: capitalizedAnimalType })}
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
                            <Button fluid size="big" className={classes.buttonConfirm} onClick={applyFixGene}>
                                {t('common.confirm')}
                            </Button>
                        </div>
                    </Modal>
                </div>
            </div>
        </div>
    );
};

export default memo(ApplyFixGeneModalContent);
