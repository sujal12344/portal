import { Dispatch, SetStateAction, useCallback, useContext, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { singularize } from '$shared/utils';
import { AnimalType } from '$shared/types/animals';

import turtleShadow from '$/assets/svg/turtles/turtle-shadow.svg';
import { CardTemplate } from '$/components/Cards/Card';

import AnimalCard from './AnimalCard';
import st from '../AnimalBreedingPage.module.scss';
import { breedingContext } from '../context';

type AnimalBreedingCardProps = {
    path: string;
    selectedAnimal;
    shelf: number;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setSelectedAnimal: Dispatch<SetStateAction<any>>;
};

const AnimalBreedingCard = ({
    path,
    selectedAnimal,
    setSelectedAnimal,
    shelf,
}: AnimalBreedingCardProps): JSX.Element => {
    const { setOpenAnimalModal, setSelectedShelf } = useContext(breedingContext);
    const { t } = useTranslation();

    const onSelectAnimal = useCallback(() => {
        setOpenAnimalModal(true);
        setSelectedShelf(shelf);
    }, [setOpenAnimalModal, setSelectedShelf, shelf]);

    let buttonText = t('breeding.select_animal_modal.card_button.title', { animalType: singularize(path) });
    let cardTemplateImage = '#';
    const questionMark = '/img/svgIcons/question-mark.svg';
    switch (true) {
        case path === 'ducks':
            cardTemplateImage = '/ducks/hatched.svg';
            break;
        case path === 'turtles':
            cardTemplateImage = turtleShadow;
            break;
        case path === 'canines':
            cardTemplateImage = questionMark;
            break;
        case path === 'felines':
            cardTemplateImage = questionMark;
            break;
        case path === 'mutants':
            cardTemplateImage = shelf === 1 ? '/ducks/hatched.svg' : turtleShadow;
            buttonText =
                shelf === 1
                    ? t('breeding.select_animal_modal.card_button.title', {
                          animalType: singularize(AnimalType.DUCKS).toLowerCase(),
                      })
                    : t('breeding.select_animal_modal.card_button.title', {
                          animalType: singularize(AnimalType.TURTLES).toLowerCase(),
                      });
            break;
        default:
    }

    const footerParam = {
        text: buttonText,
        onClick: onSelectAnimal,
    };

    useEffect(() => {
        setSelectedAnimal(null);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [path]);

    return (
        <>
            {selectedAnimal ? (
                <AnimalCard
                    animal={selectedAnimal}
                    path={path}
                    selectAnimal={onSelectAnimal}
                    text={buttonText}
                    shelf={shelf}
                />
            ) : (
                <CardTemplate
                    isAuth
                    background="#444955"
                    cover={<img src={cardTemplateImage} alt={`${singularize(path)}`} />}
                    footer={footerParam}
                    className={`${path === 'ducks' || (path === 'mutants' && shelf === 1) ? null : st.scaledCard} ${
                        st.card
                    } ${
                        path === 'felines' || path === 'canines' ? st.reducedCard : null // Someday redo it
                    }`}
                />
            )}
        </>
    );
};

export default AnimalBreedingCard;
