import cn from 'classnames';
import { Dispatch, FC, SetStateAction, useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, useLocation } from 'react-router';

import { ANIMAL_PROPERTIES } from '$shared/constants';
import { AnimalType, HatchingAnimalsParamsNew } from '$shared/types/animals';

import Swal from '$/components/Swal';
import openSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';
import { SwalType } from '$/components/common/SwalWrapper/interface';
import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useFreeGene from '$/hooks/useFreeGene';
import { claimContext } from '$/pages/AnimalBreedingPage/context';
import AnimalPreview from '$/pages/HatchAnimalPage/AnimalPreview';
import { showSuccessMessage } from '$/services/utils';

const questionMark = '/img/assets/svg/tooltip.svg';
const turtleShadow = '/img/assets/svg/turtles/turtle-shadow.svg';
const canineShadow = '/img/assets/svg/canine-shadow.svg';
const felineShadow = '/img/assets/svg/feline-shadow.svg';
const mutantShadow = '/img/assets/svg/mutant-shadow.svg';
const eagleShadow = '/img/assets/svg/eagle-shadow.svg';
const bullShadow = '/img/assets/svg/eagle-shadow.svg';
import { Card } from '../Card';
import st from './HatchedAnimalCard.module.scss';
import useArtefactUserV2 from '$/hooks/items/useArtefactUserV2';
import { IArtefactV2 } from '$shared/types/items';
import { capitalize } from '$shared/utils';

interface IProps {
    animalClaimedSwalOptions;
    className?: string;
    imgClassName?: string;
    onClick: () => void;
    animalType: string;
    animal: HatchingAnimalsParamsNew;
    setClaimedNftsIds: Dispatch<SetStateAction<string[]>>;
}

const HatchedAnimalCard: FC<IProps> = ({
    animalClaimedSwalOptions,
    onClick,
    className,
    imgClassName,
    animalType,
    animal,
    setClaimedNftsIds,
}) => {
    const { userAddress } = useAuth();
    const { setAnimal } = useContext(claimContext);
    const { t } = useTranslation(['AnimalBreedingPage', 'IncubatorComponent', 'translations'], { nsMode: 'fallback' });
    const { data: items } = useArtefactUserV2(userAddress);
    const { setOpenFixGeneModal } = useContext(claimContext);
    const freeGeneItem =
        items === undefined
            ? ({} as IArtefactV2)
            : items.find((item) => item.name === 'ART-FREEGENE' && !item.lockedIn);
    const fixGeneItem =
        items === undefined ? ({} as IArtefactV2) : items.find((item) => item.name === 'ART-FIXGENE' && !item.lockedIn);

    const animalTypeUpper = animalType.toUpperCase() as AnimalType;
    const { isLoading: isLoadingFreeGene, turnAnimalIntoAnimalFreeGene } = useFreeGene(
        freeGeneItem,
        animal.txId,
        animalTypeUpper,
    );
    const path = useLocation().pathname;
    const isBreedingPage = path.includes('breeding');
    const animalProps = ANIMAL_PROPERTIES[animalTypeUpper];
    const capitalizedAnimalType = capitalize(t(`animals.${animalType}`, { ns: 'translations' }));
    const claimAnimalWithFreeGene = useEffectiveCallback(async () => {
        if (!animal.txId) {
            return;
        }
        const result = await turnAnimalIntoAnimalFreeGene();
        if (!result) return;
        const { animalData, animalImage } = result;

        if (animalData && animalProps) {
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
                    />
                ),
                confirmButtonText: t('check_nft') + ' ' + capitalizedAnimalType,
                showDenyButton: true,
                denyButtonText: t('common.close'),
                className: 'swal-modal-footer-blue-center',
            })?.then((value) => {
                switch (value?.isConfirmed) {
                    case true: {
                        const pathToRedirect = generatePath(ROUTES[animalType.toUpperCase()], {
                            nftId: animalData.assetId,
                            tab: 'main',
                        });
                        window.location.replace(pathToRedirect);
                        break;
                    }
                }
            });

            showSuccessMessage(t, 'hatching_success_message', {
                animalType: capitalizedAnimalType,
            });
        }

        setClaimedNftsIds((prev) => [...prev, animal.txId]);
    });

    const claimWithFixGene = () => {
        setOpenFixGeneModal(true);
        setAnimal(animal);
    };

    const ImageCover = {
        [AnimalType.DUCKS]: (
            <img
                src="/ducks/hatched.svg"
                alt="Duck Cover"
                className={cn(st.img, imgClassName)}
                style={{ scale: '2' }}
            />
        ),
        [AnimalType.TURTLES]: (
            <img src={turtleShadow} alt="Turtle Cover" className={cn(st.img, imgClassName, st.imgTrtl)} />
        ),
        [AnimalType.MUTANTS]: (
            <img src={mutantShadow} alt="Mutant Cover" className={cn(st.img, st.imgMutant, imgClassName)} />
        ),
        [AnimalType.CANINES]: (
            <img
                src={canineShadow}
                alt="Canine Cover"
                className={cn(st.img, st.imgBigger, st.imgCanine, imgClassName)}
            />
        ),
        [AnimalType.FELINES]: (
            <img
                src={felineShadow}
                alt="Feline Cover"
                className={cn(st.img, st.imgBigger, st.imgFeline, imgClassName)}
            />
        ),
        [AnimalType.EAGLES]: (
            <img src={eagleShadow} alt="Eagle Cover" className={cn(st.img, st.imgBigger, st.imgEagl, imgClassName)} />
        ),
        [AnimalType.BULLS]: (
            <img src={bullShadow} alt="Bull Cover" className={cn(st.img, st.imgBigger, st.imgBull, imgClassName)} />
        ),
        default: <img src={questionMark} alt="Question Mark" className={cn(st.img, st.tooltipImg, imgClassName)} />,
    };

    return (
        <>
            <Card
                isAuth
                className={cn(st.card, className, 'conic-gradient-event')}
                cover={ImageCover[animalTypeUpper] || ImageCover.default}
                footer={{
                    text: t('claim.claim_btn_ready', {
                        animalType: capitalizedAnimalType,
                    }),
                    className: st.footer,
                    buttonClassName: st.btn,
                    disabled: isLoadingFreeGene,
                    secondButton:
                        freeGeneItem && isBreedingPage && animalType.toUpperCase() !== AnimalType.MUTANTS
                            ? {
                                  text: t('claim.claim_with_free_gene'),
                                  onClick: claimAnimalWithFreeGene,
                                  disabled: isLoadingFreeGene,
                              }
                            : undefined,
                    bottomButton:
                        fixGeneItem && isBreedingPage && animalType.toUpperCase() !== AnimalType.MUTANTS
                            ? {
                                  text: t('claim.claim_with_fix_gene'),
                                  onClick: claimWithFixGene,
                                  disabled: isLoadingFreeGene,
                              }
                            : undefined,
                }}
                onClick={onClick}
            />

            {animalClaimedSwalOptions && <Swal options={animalClaimedSwalOptions} />}
        </>
    );
};
export default HatchedAnimalCard;
