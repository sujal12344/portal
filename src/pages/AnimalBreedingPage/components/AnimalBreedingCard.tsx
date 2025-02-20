import { Dispatch, SetStateAction, useCallback, useContext, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import { AnimalType } from '$shared/types/animals';
import { singularize } from '$shared/utils';

import turtleShadow from '$/assets/svg/turtles/turtle-shadow.svg';
import canineShadow from '$/assets/svg/canine-shadow.svg';
import felineShadow from '$/assets/svg/feline-shadow.svg';
import eagleShadow from '$/assets/svg/eagle-shadow.svg';
import { CardTemplate } from '$/components/Cards/Card';

import st from '../AnimalBreedingPage.module.scss';
import { breedingContext } from '../context';
import AnimalCard from './AnimalCard';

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
    let cardTemplateClassName = '';
    const questionMark = '/img/svgIcons/question-mark.svg';
    switch (path) {
        case 'ducks':
            cardTemplateImage = '/ducks/hatched.svg';
            break;
        case 'turtles':
            cardTemplateImage = turtleShadow;
            cardTemplateClassName = st.scaledCard;
            break;
        case 'canines':
            cardTemplateImage = canineShadow;
            break;
        case 'felines':
            cardTemplateImage = felineShadow;
            break;
        case 'eagles':
            cardTemplateImage = eagleShadow;
            break;
        case 'mutants':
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
            cardTemplateImage = questionMark;
            cardTemplateClassName = st.reducedCard;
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
                    className={cn(st.card, cardTemplateClassName, 'breeding-page-card-template-event', {
                        [st.scaledCard]: path === 'mutants' && shelf === 2,
                        [st.canineCard]: path === 'canines',
                        [st.felineCard]: path === 'felines',
                        [st.eagleCard]: path === 'eagles',
                    })}
                />
            )}
        </>
    );
};

export default AnimalBreedingCard;
